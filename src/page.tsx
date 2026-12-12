import { Layout, LayoutContent } from '@astryxdesign/core/Layout';
import { VisuallyHidden } from '@astryxdesign/core/VisuallyHidden';
import { Check, ListChecks, Monitor, Plus } from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { useEffect, useRef, useState } from 'react';
import type { FormEvent, PointerEvent } from 'react';
import { TaskRow } from './TaskRow';
import { loadTasks, parseTasks, storageKey } from './tasks';
import type { Task } from './tasks';

const filters = [
  { id: 'all', label: 'Все', empty: 'Пока нет задач' },
  { id: 'active', label: 'В работе', empty: 'Нет задач в работе' },
  { id: 'completed', label: 'Готово', empty: 'Нет выполненных задач' },
] as const;

type Filter = (typeof filters)[number]['id'];

function matchesFilter(task: Task, filter: Filter) {
  if (filter === 'all') return true;
  return task.completed === (filter === 'completed');
}

function AnimatedNumber({ value }: { value: number }) {
  return (
    <span className="number-slot" aria-hidden="true">
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.span
          key={value}
          initial={{ y: '85%', opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: '-85%', opacity: 0 }}
          transition={{ duration: 0.26 }}
        >{value}</motion.span>
      </AnimatePresence>
    </span>
  );
}

export default function Page() {
  const [storage, setStorage] = useState(loadTasks);
  const [filter, setFilter] = useState<Filter>('all');
  const [announcement, setAnnouncement] = useState('');
  const [deletedId, setDeletedId] = useState<string>();
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const fieldPulseRef = useRef<HTMLSpanElement>(null);
  const fieldAnimation = useRef<Animation>(null);
  const invalidAnimation = useRef<Animation>(null);
  const reduceMotion = useReducedMotion();

  const { tasks, available } = storage;
  const completed = tasks.filter(task => task.completed).length;
  const visible = tasks.filter(task => matchesFilter(task, filter));
  const counts = { all: tasks.length, active: tasks.length - completed, completed };

  useEffect(() => {
    function sync(event: StorageEvent) {
      if (event.storageArea !== localStorage) return;
      if (event.key === storageKey || event.key === null) {
        setStorage({ tasks: parseTasks(event.newValue), available: true });
      }
    }

    window.addEventListener('storage', sync);
    return () => window.removeEventListener('storage', sync);
  }, []);

  function updateTasks(update: (current: Task[]) => Task[]) {
    const stored = available ? loadTasks() : storage;
    const next = update(stored.available ? stored.tasks : tasks);

    try {
      localStorage.setItem(storageKey, JSON.stringify(next));
      setStorage({ tasks: next, available: true });
    } catch {
      setStorage({ tasks: next, available: false });
    }
  }

  function addTask(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const input = inputRef.current!;
    const title = input.value.trim();

    if (!title) {
      input.setCustomValidity('Введите название задачи.');
      input.reportValidity();
      return;
    }

    const task = { id: crypto.randomUUID(), title, completed: false };
    updateTasks(current => [...current, task]);
    if (filter === 'completed') setFilter('all');
    input.value = '';
    input.focus();
    setAnnouncement(`Добавлена задача «${title}».`);
  }

  function moveFocusFrom(task: Task, selector: string) {
    const rows = [...(listRef.current?.children ?? [])].filter(row => !row.hasAttribute('inert'));
    const index = visible.findIndex(item => item.id === task.id);
    const nextControl = (rows[index + 1] ?? rows[index - 1])?.querySelector<HTMLElement>(selector);
    (nextControl ?? inputRef.current)?.focus();
  }

  function toggleTask(task: Task, checked: boolean) {
    if (filter !== 'all') moveFocusFrom(task, 'input');
    updateTasks(current => current.map(item => (
      item.id === task.id ? { ...item, completed: checked } : item
    )));
    setAnnouncement(checked
      ? `Выполнена задача «${task.title}».`
      : `Задача «${task.title}» возвращена в работу.`);
  }

  function deleteTask(task: Task) {
    moveFocusFrom(task, 'button');
    setDeletedId(task.id);
    updateTasks(current => current.filter(item => item.id !== task.id));
    setAnnouncement(`Удалена задача «${task.title}».`);
  }

  function onInput(event: FormEvent<HTMLInputElement>) {
    event.currentTarget.setCustomValidity('');
    if (reduceMotion) return;
    fieldAnimation.current?.cancel();
    fieldAnimation.current = fieldPulseRef.current?.animate([
      { opacity: 0.75, transform: 'scaleX(0.94)' },
      { opacity: 0, transform: 'scaleX(1)' },
    ], { duration: 440, easing: 'ease-out' }) ?? null;
  }

  function onInvalid() {
    if (reduceMotion) return;
    invalidAnimation.current?.cancel();
    invalidAnimation.current = inputRef.current?.animate([
      { transform: 'translateX(0)' },
      { transform: 'translateX(-7px)' },
      { transform: 'translateX(6px)' },
      { transform: 'translateX(-4px)' },
      { transform: 'translateX(2px)' },
      { transform: 'translateX(0)' },
    ], { duration: 320, easing: 'ease-out' }) ?? null;
  }

  function moveLight(event: PointerEvent<HTMLElement>) {
    if (reduceMotion || event.pointerType !== 'mouse') return;
    const panel = event.currentTarget;
    const bounds = panel.getBoundingClientRect();
    panel.style.setProperty('--pointer-x', `${event.clientX - bounds.left}px`);
    panel.style.setProperty('--pointer-y', `${event.clientY - bounds.top}px`);
  }

  return (
    <Layout
      height="auto"
      content={
        <LayoutContent padding={0} isScrollable={false} role="presentation">
          <header className="masthead frame">
            <p className="brand">
              <span className="brand-mark"><Check size={19} aria-hidden="true" /></span>
              Порядок
            </p>
            <p className="storage-status" role="status">
              <Monitor size={16} aria-hidden="true" />
              {available ? 'Хранится в браузере' : 'Хранилище недоступно'}
            </p>
          </header>

          <main className="workspace frame">
            <section className="overview" aria-labelledby="page-title">
              <h1 id="page-title"><span>Список</span>{' '}<span>задач</span></h1>
              <section className="completion" aria-labelledby="completion-label">
                <header className="completion-header">
                  <h2 id="completion-label">Выполнено</h2>
                  <p className="completion-count" aria-hidden="true">
                    <AnimatedNumber value={completed} /> <small>из <AnimatedNumber value={tasks.length} /></small>
                  </p>
                </header>
                <VisuallyHidden>
                  <progress
                    aria-labelledby="completion-label"
                    aria-valuetext={`${completed} из ${tasks.length}`}
                    value={completed}
                    max={tasks.length || 1}
                  />
                </VisuallyHidden>
                <span className="progress-track" aria-hidden="true">
                  <span className="progress-fill" style={{ inlineSize: `${tasks.length ? completed / tasks.length * 100 : 0}%` }}>
                    <span className="progress-sweep" key={`${completed}:${tasks.length}`} />
                  </span>
                </span>
              </section>
            </section>

            <motion.section
              className="sheet"
              aria-label="Задачи"
              onPointerMove={moveLight}
              layout="size"
              transition={{ layout: { type: 'spring', stiffness: 340, damping: 32 } }}
            >
              <motion.form className="entry" onSubmit={addTask} onInvalid={onInvalid} layout="position">
                <label htmlFor="task-title">Новая задача</label>
                <section className="entry-controls">
                  <span className="entry-field">
                    <input
                      id="task-title"
                      name="title"
                      ref={inputRef}
                      type="text"
                      required
                      maxLength={240}
                      autoComplete="off"
                      placeholder="Что нужно сделать?"
                      onInput={onInput}
                    />
                    <span className="field-pulse" ref={fieldPulseRef} aria-hidden="true" />
                  </span>
                  <motion.button className="add-button" type="submit" whileTap={{ scale: 0.9 }}>
                    <Plus size={19} aria-hidden="true" />
                    Добавить
                  </motion.button>
                </section>
              </motion.form>

              <motion.nav className="filters" aria-label="Фильтр задач" layout="position">
                {filters.map(item => (
                  <motion.button
                    key={item.id}
                    type="button"
                    aria-pressed={item.id === filter}
                    aria-label={`${item.label} ${counts[item.id]}`}
                    onClick={() => setFilter(item.id)}
                    whileTap={{ scale: 0.91 }}
                  >
                    {item.id === filter && (
                      <motion.span
                        className="filter-indicator"
                        layoutId="filter-indicator"
                        transition={{ type: 'spring', stiffness: 430, damping: 30 }}
                        aria-hidden="true"
                      />
                    )}
                    {item.label} <span className="filter-count"><AnimatedNumber value={counts[item.id]} /></span>
                  </motion.button>
                ))}
              </motion.nav>

              <section className="list-content">
                <ul className="task-list" ref={listRef} role={visible.length ? 'list' : 'presentation'} data-empty={!visible.length || undefined}>
                  <AnimatePresence mode="popLayout" custom={deletedId}>
                    {visible.map((task, index) => (
                      <TaskRow
                        task={task}
                        key={task.id}
                        enterDelay={Math.min(index, 6) * 0.035}
                        onToggle={toggleTask}
                        onDelete={deleteTask}
                      />
                    ))}
                  </AnimatePresence>
                </ul>
                <AnimatePresence mode="popLayout">
                  {visible.length === 0 && (
                    <motion.section
                      className="empty"
                      key={filter}
                      initial={{ y: 18, opacity: 0 }}
                      animate={{ y: 0, opacity: 1 }}
                      exit={{ y: -10, opacity: 0 }}
                      transition={{ duration: 0.25 }}
                    >
                      <span className="empty-mark"><ListChecks size={25} aria-hidden="true" /></span>
                      <p>{filters.find(item => item.id === filter)?.empty}</p>
                      {tasks.length === 0 && filter === 'all' && <small>Добавьте первую задачу выше.</small>}
                    </motion.section>
                  )}
                </AnimatePresence>
              </section>
              <VisuallyHidden><p role="status">{announcement}</p></VisuallyHidden>
            </motion.section>
          </main>
        </LayoutContent>
      }
    />
  );
}
