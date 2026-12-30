import { useEffect, useMemo, useState } from 'react';
import type { ProjectSelection, ProjectsResponse } from '../types';

interface WorkProps {
  data: ProjectsResponse | null;
  loading: boolean;
  error: string | null;
  onRetry: () => void;
  onSelect: (selection: ProjectSelection) => void;
}

export function Work({ data, loading, error, onRetry, onSelect }: WorkProps) {
  const [activeFilter, setActiveFilter] = useState('All');

  useEffect(() => {
    setActiveFilter('All');
  }, [data]);

  const filters = data?.filters ?? [];

  const visibleGroups = useMemo(() => {
    if (!data) {
      return [];
    }

    if (activeFilter === 'All') {
      return data.groups;
    }

    return data.groups
      .map((group) => ({
        ...group,
        projects: group.projects.filter((project) => project.type === activeFilter),
      }))
      .filter((group) => group.projects.length > 0);
  }, [activeFilter, data]);

  const visibleCount = visibleGroups.reduce((sum, group) => sum + group.projects.length, 0);

  return (
    <section className="section work" id="work" aria-labelledby="work-title">
      <div className="wrap">
        <div className="section-intro">
          <div>
            <p className="eyebrow">Projects &amp; labs</p>
            <h2 id="work-title">Work and research.</h2>
          </div>
          <p className="section-intro__lede">
            A selection of projects, security research and hands-on labs. Open any card for the
            details.
          </p>
        </div>

        <div className="work-controls">
          <div className="filters" role="group" aria-label="Filter projects by area">
            {filters.length > 0 ? (
              filters.map((filter) => (
                <button
                  key={filter}
                  type="button"
                  className="filter"
                  aria-pressed={activeFilter === filter}
                  onClick={() => setActiveFilter(filter)}
                >
                  {filter}
                </button>
              ))
            ) : loading ? (
              <span className="filters-skeleton" aria-hidden="true" />
            ) : null}
          </div>

          {data && (
            <p className="work-count" aria-live="polite">
              {visibleCount} of {data.total} projects
            </p>
          )}
        </div>

        {loading && <WorkSkeleton />}

        {!loading && error && (
          <div className="state-card" role="alert">
            <p className="eyebrow">Connection lost</p>
            <h3>Projects could not load.</h3>
            <p>{error}</p>
            <button type="button" className="btn btn--solid" onClick={onRetry}>
              Try again
              <span className="btn__arrow" aria-hidden="true">
                →
              </span>
            </button>
          </div>
        )}

        {!loading && !error && data && visibleGroups.length === 0 && (
          <div className="state-card">
            <p className="eyebrow">Nothing here yet</p>
            <h3>No projects in this area.</h3>
            <p>Choose another filter to see more of the work.</p>
            <button type="button" className="btn" onClick={() => setActiveFilter('All')}>
              Show all projects
            </button>
          </div>
        )}

        {!loading && !error && data && visibleGroups.length > 0 && (
          <div className="work-groups">
            {visibleGroups.map((group) => (
              <details key={group.id} className="work-group" open>
                <summary className="work-group__summary">
                  <span className="work-group__name">{group.name}</span>
                  <span className="work-group__meta">{group.meta}</span>
                  <span className="work-group__count">
                    {group.projects.length} {group.projects.length === 1 ? 'project' : 'projects'}
                  </span>
                  <span className="work-group__toggle" aria-hidden="true" />
                </summary>

                <ul className="work-grid">
                  {group.projects.map((project) => (
                    <li key={project.slug}>
                      <button
                        type="button"
                        className="work-card"
                        aria-haspopup="dialog"
                        aria-label={`Open project details: ${project.title}`}
                        onClick={() => onSelect({ project, groupName: group.name })}
                      >
                        <span className="work-card__top">
                          <span className="tag">{project.type}</span>
                          <span className="work-card__icon" aria-hidden="true">
                            ↗
                          </span>
                        </span>
                        <span className="work-card__title">{project.title}</span>
                        <span className="work-card__headline">{project.headline}</span>
                        <span className="work-card__fact">
                          <span>
                            <span className="work-card__label">Context</span> {project.year}
                          </span>
                          <span className="work-card__more">View project</span>
                        </span>
                      </button>
                    </li>
                  ))}
                </ul>
              </details>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

function WorkSkeleton() {
  return (
    <div className="work-groups" aria-busy="true">
      <span className="sr-only">Loading projects…</span>
      <div className="work-group work-group--skeleton" aria-hidden="true">
        <div className="skeleton skeleton--heading" />
        <div className="work-grid">
          {[0, 1, 2].map((item) => (
            <div className="skeleton-card" key={item}>
              <div className="skeleton skeleton--tag" />
              <div className="skeleton skeleton--title" />
              <div className="skeleton skeleton--line" />
              <div className="skeleton skeleton--line skeleton--line-short" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
