import { MagnifyingGlass, X } from '@phosphor-icons/react';
import { useEffect, useRef, useState, type ReactNode } from 'react';

type Option = { value: string; label: string };
export type CollectionControl = {
  key: string;
  label: string;
  options: Option[];
  segmented?: boolean;
};

export function useCollection<T extends { title: string }>(
  entries: T[],
  controls: CollectionControl[],
  matches: (entry: T, state: URLSearchParams) => boolean,
  keywords: (entry: T) => string[],
  reverseSort = '',
) {
  const [state, setState] = useState(() => new URLSearchParams());
  useEffect(() => {
    const read = () => setState(new URLSearchParams(location.search));
    read();
    window.addEventListener('popstate', read);
    return () => window.removeEventListener('popstate', read);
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
  if (order === 'title') results.sort((a, b) => a.title.localeCompare(b.title, 'en'));
  if (order && order === reverseSort) results.reverse();
  return { results, query, value, write, active: Boolean(query) || controls.some(control => value(control) !== control.options[0].value) };
}

export const titleSort = { value: 'title', label: 'Title A–Z' };

export function Collection({ title, description, noun, controls, model, children }: {
  title: string;
  description?: string;
  noun: string;
  controls: CollectionControl[];
  model: ReturnType<typeof useCollection>;
  children: ReactNode;
}) {
  const input = useRef<HTMLInputElement>(null);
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
      {controls.map(control => control.segmented ? (
        <div className="collection-views" role="group" aria-label={control.label} key={control.key}>
          {control.options.map(option => <button type="button" key={option.value}
            aria-pressed={model.value(control) === option.value}
            onClick={() => model.write(control.key, option.value)}>{option.label}</button>)}
        </div>
      ) : <label className="collection-select" key={control.key}>
        <span>{control.label}</span>
        <select value={model.value(control)} onChange={event => model.write(control.key, event.currentTarget.value)}>
          {control.options.map(option => <option value={option.value} key={option.value}>{option.label}</option>)}
        </select>
      </label>)}
    </div>
    <div className="collection-status journal-meta">
      <span role="status">{model.results.length} {noun}{model.results.length === 1 ? '' : 's'}</span>
      <button type="button" hidden={!model.active} onClick={() => {
        model.write();
        input.current?.focus();
      }}>Reset</button>
    </div>
    {model.results.length ? children : <p className="collection-empty">No matching {noun}s. Try a different search or reset the controls.</p>}
  </>;
}
