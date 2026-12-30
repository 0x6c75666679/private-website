import { useEffect, useRef, type MouseEvent } from 'react';
import type { ProjectSelection } from '../types';

interface ProjectDialogProps {
  selection: ProjectSelection | null;
  onClose: () => void;
  onDiscuss: (projectTitle: string) => void;
}

export function ProjectDialog({ selection, onClose, onDiscuss }: ProjectDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const project = selection?.project ?? null;

  useEffect(() => {
    const dialog = dialogRef.current;

    if (!dialog) {
      return;
    }

    if (selection) {
      if (!dialog.open) {
        dialog.showModal();
      }
      document.body.classList.add('dialog-open');
    } else if (dialog.open) {
      dialog.close();
    }

    return () => {
      document.body.classList.remove('dialog-open');
    };
  }, [selection]);

  function closeDialog() {
    dialogRef.current?.close();
  }

  function handleBackdropClick(event: MouseEvent<HTMLDialogElement>) {
    if (event.target !== event.currentTarget) {
      return;
    }

    const rect = event.currentTarget.getBoundingClientRect();
    const inside =
      event.clientX >= rect.left &&
      event.clientX <= rect.right &&
      event.clientY >= rect.top &&
      event.clientY <= rect.bottom;

    if (!inside) {
      closeDialog();
    }
  }

  return (
    <dialog
      ref={dialogRef}
      className="project-dialog"
      aria-labelledby={project ? 'project-dialog-title' : undefined}
      onClose={onClose}
      onClick={handleBackdropClick}
    >
      {project && selection && (
        <article className="project-sheet">
          <header className="project-sheet__head">
            <div className="project-sheet__tags">
              <span className="tag">{project.type}</span>
              <span className="project-sheet__group">{selection.groupName}</span>
            </div>
            <button
              type="button"
              className="icon-button"
              aria-label="Close project details"
              onClick={closeDialog}
            >
              <svg viewBox="0 0 20 20" width="18" height="18" aria-hidden="true" focusable="false">
                <path
                  d="M5 5l10 10M15 5L5 15"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.6"
                  strokeLinecap="round"
                />
              </svg>
            </button>
          </header>

          <h2 id="project-dialog-title">{project.title}</h2>
          <p className="project-sheet__lede">{project.summary}</p>

          <dl className="project-facts">
            <div>
              <dt>Role</dt>
              <dd>{project.role}</dd>
            </div>
            <div>
              <dt>Format</dt>
              <dd>{project.timeline}</dd>
            </div>
            <div>
              <dt>Context</dt>
              <dd>{project.year}</dd>
            </div>
          </dl>

          <div className="project-sheet__body">
            <section>
              <h3>Context</h3>
              <p>{project.problem}</p>
            </section>
            <section>
              <h3>Focus areas</h3>
              <p>{project.approach}</p>
            </section>
            <section>
              <h3>Outcome</h3>
              <p>{project.result}</p>
            </section>
          </div>

          <div className="project-sheet__stack">
            <h3>Stack &amp; areas</h3>
            <ul>
              {project.stack.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>

          <footer className="project-sheet__foot">
            <p>Want to know more about this work?</p>
            <div className="project-sheet__actions">
              {project.link && (
                <a className="text-link" href={project.link} target="_blank" rel="noreferrer">
                  View on GitHub <span aria-hidden="true">↗</span>
                </a>
              )}
              <button
                type="button"
                className="btn btn--solid"
                onClick={() => onDiscuss(project.title)}
              >
                Ask about this work
                <span className="btn__arrow" aria-hidden="true">
                  →
                </span>
              </button>
            </div>
          </footer>
        </article>
      )}
    </dialog>
  );
}
