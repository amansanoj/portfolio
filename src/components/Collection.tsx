import { Workbench } from './Workbench';
import { PageMasthead } from './PageMasthead';
import { searchTerms } from '../lib/search-terms';
import { restoreCollectionPosition, saveCollectionPosition } from '../lib/collection-return';
import { CaretDown, Faders, List, MagnifyingGlass, SquaresFour, X } from '@phosphor-icons/react';
import { Fragment, useEffect, useRef, useState, type ReactNode } from 'react';

type Option = { value: string; label: string };
export type CollectionControl = {
  key: string;
  label: string;
  options: Option[];
  segmented?: boolean;
  filter?: boolean;
};

export function useCollection<T extends { title: string; slug: string }>(
  entries: T[],
  controls: CollectionControl[],
  matches: (entry: T, state: URLSearchParams) => boolean,
  keywords: (entry: T) => string[],
  compareDates?: (a: T, b: T, order: string) => number,
) {
  const [state, setState] = useState(() => new URLSearchParams());
  const hydrating = useRef(true);
  useEffect(() => {
    if (hydrating.current && state.toString() === new URLSearchParams(location.search).toString()) {
      hydrating.current = false;
      restoreCollectionPosition();
    }
  }, [state]);
  useEffect(() => {
    const read = () => setState(new URLSearchParams(location.search));
    read();
    document.addEventListener('click', saveCollectionPosition, true);
    window.addEventListener('popstate', read);
    return () => {
      window.removeEventListener('popstate', read);
      document.removeEventListener('click', saveCollectionPosition, true);
    };
  }, []);
  const value = (control: CollectionControl) => {
    const selected = state.get(control.key);
    return control.options.find(option => option.value === selected)?.value ?? control.options[0].value;
  };
  const write = (key?: string, next?: string) => {
    const url = new URL(location.href);
    if (!key) {
      url.searchParams.delete('q');
      for (const control of controls) {
        // A valid layout preference survives clearing the result criteria.
        if (control.segmented && value(control) === url.searchParams.get(control.key)) continue;
        url.searchParams.delete(control.key);
      }
    } else if (!next || controls.find(control => control.key === key)?.options[0].value === next) {
      url.searchParams.delete(key);
    } else {
      url.searchParams.set(key, next);
    }
    history.replaceState(history.state, '', url);
    setState(url.searchParams);
  };
  const query = state.get('q') ?? '';
  const terms = searchTerms(query);
  const validated = new URLSearchParams(controls.map(control => [control.key, value(control)]));
  const results = entries.filter(entry => {
    if (!matches(entry, validated)) return false;
    if (!terms.length) return true;
    const text = [entry.title, ...keywords(entry)].join(' ').toLowerCase();
    return terms.every(term => text.includes(term));
  });
  const order = validated.get('sort');
  if (order === 'title' || order === 'title-desc') {
    const direction = order === 'title' ? 1 : -1;
    results.sort((a, b) => direction * a.title.localeCompare(b.title, 'en'));
  }
  if (compareDates && (order === 'newest' || order === 'oldest')) {
    results.sort((a, b) => compareDates(a, b, order));
  }
  return { results, query, value, write, active: Boolean(query) || controls.some(control => !control.segmented && value(control) !== control.options[0].value) };
}

export const titleSort = [{ value: 'title', label: 'A–Z' }, { value: 'title-desc', label: 'Z–A' }];

export function facet(key: string, label: string, values: string[], all = 'All') {
  return { key, label, filter: true, options: [{ value: '', label: all },
    ...values.map(value => ({ value, label: value }))] };
}

export function compareDate(a: string | undefined, b: string | undefined, order: string) {
  if (!a || !b) return Number(!a) - Number(!b);
  return order === 'oldest' ? a.localeCompare(b) : b.localeCompare(a);
}

function Choice({ control, model }: { control: CollectionControl; model: ReturnType<typeof useCollection> }) {
  return <label className="collection-select" data-field={control.key}>
    <span>{control.label}</span>
    <select aria-label={control.label} value={model.value(control)} onChange={event => model.write(control.key, event.currentTarget.value)}>
      {control.options.map(option => <option value={option.value} key={option.value}>{option.label}</option>)}
    </select>
    <CaretDown size={14} aria-hidden/>
  </label>;
}

export function Collection({ title, introduction, noun, controls, model, children }: {
  title: string;
  introduction: string;
  noun: string;
  controls: CollectionControl[];
  model: ReturnType<typeof useCollection>;
  children: ReactNode;
}) {
  const input = useRef<HTMLInputElement>(null);
  const filters = controls.filter(control => control.filter);
  const activeFilters = filters.filter(control => model.value(control));
  const filterButton = useRef<HTMLButtonElement>(null);
  const panelId = `${noun}-filters`;
  return <>
    <PageMasthead title={title} description={introduction}>
      {noun === 'project'
        ? <a className="desk-note" href="/projects/macro-pad/">
            <Workbench detail="keys"/>
            <span><small>On my desk</small>Four buttons for my Mac</span>
          </a>
        : <a className="desk-note" href="/blog/2025-06-07-building-gardenx-for-a-school-farm/">
            <Workbench detail="plant"/>
            <span><small>Back at school</small>How we sold the harvest</span>
          </a>}
    </PageMasthead>
    <div className="collection-toolbar" role="search" aria-label={`Browse ${noun}s`}>
      <div className="collection-search">
        <MagnifyingGlass size={18} aria-hidden/>
        <input ref={input} type="search" aria-label={`Search ${noun}s`} placeholder={`Search ${noun}s`}
          value={model.query} onChange={event => model.write('q', event.currentTarget.value)}/>
        {model.query && <button type="button" className="icon-control" aria-label="Clear search" onClick={() => {
          model.write('q', '');
          input.current?.focus();
        }}><X size={17} aria-hidden/></button>}
      </div>
      {controls.filter(control => !control.filter && !control.segmented).map(control =>
        <Choice key={control.key} control={control} model={model}/>)}
      {!!filters.length && <>
        <button ref={filterButton} className="collection-filter-button" type="button" title="Filters" popoverTarget={panelId}>
          <Faders size={18} aria-hidden/> <span className="filter-label">Filters</span> {activeFilters.length > 0 && <span>{activeFilters.length}</span>}
        </button>
        <div id={panelId} popover="auto" className="collection-filter-panel"
          aria-label={`Filter ${noun}s`}
          onBeforeToggle={event => {
            if (event.newState !== 'open') return;
            const anchor = filterButton.current?.getBoundingClientRect();
            if (!anchor) return;
            const below = innerHeight - anchor.bottom;
            const above = anchor.top;
            const opensAbove = below < 260 && above > below;
            event.currentTarget.style.setProperty('--filter-top', opensAbove ? 'auto' : `${anchor.bottom + 8}px`);
            event.currentTarget.style.setProperty('--filter-bottom', opensAbove ? `${innerHeight - anchor.top + 8}px` : 'auto');
            event.currentTarget.style.setProperty('--filter-room', `${Math.max(0, (opensAbove ? above : below) - 20)}px`);
            event.currentTarget.style.setProperty('--filter-right', `clamp(12px, ${document.documentElement.clientWidth - anchor.right}px, max(12px, calc(100% - 20rem - 12px)))`);
          }}>
          <div className="collection-filter-heading">
            <strong>Filters</strong>
            <button type="button" className="icon-control" aria-label="Close filters" popoverTarget={panelId} popoverTargetAction="hide"><X size={18} aria-hidden/></button>
          </div>
          {filters.map(control => <Choice key={control.key} control={control} model={model}/>)}
        </div>
      </>}
      {controls.filter(control => control.segmented).map(control => (
        <div className="collection-views" role="group" aria-label={control.label} key={control.key}>
          {control.options.map(option => <button type="button" key={option.value}
            aria-pressed={model.value(control) === option.value} aria-label={option.label} title={option.label}
            onClick={() => model.write(control.key, option.value)}>
            {option.value === 'gallery' ? <SquaresFour size={19} aria-hidden/> : <List size={19} aria-hidden/>}
          </button>)}
        </div>
      ))}
    </div>
    <div className="collection-status journal-meta">
      <span role="status">{model.results.length} {noun}{model.results.length === 1 ? '' : 's'}</span>
      {activeFilters.map(control => <button type="button" className="collection-chip" key={control.key}
        aria-label={`Remove ${control.label.toLowerCase()} filter`}
        onClick={() => { model.write(control.key, ''); filterButton.current?.focus(); }}>
        {model.value(control)} <X size={14} aria-hidden/>
      </button>)}
      <button type="button" hidden={!model.active} onClick={() => {
        model.write();
        input.current?.focus();
      }}>Reset</button>
    </div>
    <Fragment key={model.results.map(entry => entry.slug).join(',')}>
      {model.results.length ? children : <p className="collection-empty">No matching {noun}s. Try a different search or reset the filters.</p>}
    </Fragment>
  </>;
}
