import { restoreCollectionPosition, saveCollectionPosition } from '../lib/collection-return';
import { Faders, MagnifyingGlass, X } from '@phosphor-icons/react';
import { useEffect, useRef, useState, type ReactNode } from 'react';

type Option = { value: string; label: string };
export type CollectionControl = {
  key: string;
  label: string;
  options: Option[];
  segmented?: boolean;
  filter?: boolean;
};

export function useCollection<T extends { title: string }>(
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
      for (const field of ['q', ...controls.map(control => control.key)]) url.searchParams.delete(field);
    } else if (!next || controls.find(control => control.key === key)?.options[0].value === next) {
      url.searchParams.delete(key);
    } else {
      url.searchParams.set(key, next);
    }
    history.replaceState(history.state, '', url);
    setState(url.searchParams);
  };
  const query = state.get('q') ?? '';
  const terms = query.toLowerCase().trim().split(/\s+/).filter(Boolean);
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
  return { results, query, value, write, active: Boolean(query) || controls.some(control => value(control) !== control.options[0].value) };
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
  return <label className="collection-select">
    <span>{control.label}</span>
    <select aria-label={control.label} value={model.value(control)} onChange={event => model.write(control.key, event.currentTarget.value)}>
      {control.options.map(option => <option value={option.value} key={option.value}>{option.label}</option>)}
    </select>
  </label>;
}

export function Collection({ title, description, noun, controls, model, children }: {
  title: string;
  description?: string;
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
    <div className="collection-masthead">
      <h1>{title}</h1>
      {description && <p>{description}</p>}
    </div>
    <div className="collection-toolbar" role="search" aria-label={`Browse ${noun}s`}>
      <div className="collection-search">
        <MagnifyingGlass size={18} aria-hidden/>
        <input ref={input} type="search" aria-label={`Search ${noun}s`} placeholder={`Search ${noun}s`}
          value={model.query} onChange={event => model.write('q', event.currentTarget.value)}/>
        {model.query && <button type="button" aria-label="Clear search" onClick={() => {
          model.write('q', '');
          input.current?.focus();
        }}><X size={17} aria-hidden/></button>}
      </div>
      {controls.filter(control => !control.filter && !control.segmented).map(control =>
        <Choice key={control.key} control={control} model={model}/>)}
      {!!filters.length && <>
        <button ref={filterButton} className="collection-filter-button" type="button" popoverTarget={panelId}>
          <Faders size={18} aria-hidden/> Filters {activeFilters.length > 0 && <span>{activeFilters.length}</span>}
        </button>
        <div id={panelId} popover="auto" className="collection-filter-panel"
          aria-label={`Filter ${noun}s`}
          onBeforeToggle={event => {
            if (event.newState !== 'open') return;
            const anchor = filterButton.current?.getBoundingClientRect();
            if (!anchor) return;
            event.currentTarget.style.setProperty('--filter-top', `${anchor.bottom + 8}px`);
            event.currentTarget.style.setProperty('--filter-right', `clamp(12px, ${innerWidth - anchor.right}px, max(12px, calc(100vw - 20rem - 12px)))`);
          }}>
          <div className="collection-filter-heading">
            <strong>Filters</strong>
            <button type="button" aria-label="Close filters" popoverTarget={panelId} popoverTargetAction="hide"><X size={18} aria-hidden/></button>
          </div>
          {filters.map(control => <Choice key={control.key} control={control} model={model}/>)}
        </div>
      </>}
      {controls.filter(control => control.segmented).map(control => (
        <div className="collection-views" role="group" aria-label={control.label} key={control.key}>
          {control.options.map(option => <button type="button" key={option.value}
            aria-pressed={model.value(control) === option.value}
            onClick={() => model.write(control.key, option.value)}>{option.label}</button>)}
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
    {model.results.length ? children : <p className="collection-empty">No matching {noun}s. Try a different search or reset the controls.</p>}
  </>;
}
