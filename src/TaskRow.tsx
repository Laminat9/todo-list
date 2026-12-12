import { Check, Trash2 } from 'lucide-react';
import { motion, useIsPresent, usePresenceData, useReducedMotion } from 'motion/react';
import { forwardRef } from 'react';
import type { Task } from './tasks';

type Props = {
  task: Task;
  enterDelay: number;
  onToggle: (task: Task, checked: boolean) => void;
  onDelete: (task: Task) => void;
};

const rowSpring = { type: 'spring', stiffness: 390, damping: 27 } as const;

export const TaskRow = forwardRef<HTMLLIElement, Props>(function TaskRow(
  { task, enterDelay, onToggle, onDelete },
  ref,
) {
  const isPresent = useIsPresent();
  const deletedId = usePresenceData();
  const reduceMotion = useReducedMotion();
  const isDeleting = !isPresent && deletedId === task.id;

  return (
    <motion.li
      className="task"
      ref={ref}
      layout="position"
      inert={!isPresent}
      aria-hidden={!isPresent || undefined}
      data-deleting={isDeleting || undefined}
      initial={{ opacity: 0, x: -26, y: 8, scale: 0.96 }}
      animate={{ opacity: 1, x: 0, y: 0, scale: 1 }}
      exit={{
        opacity: 0,
        x: isDeleting ? 66 : 14,
        scale: isDeleting ? 0.88 : 0.96,
        transition: { duration: reduceMotion ? 0.08 : 0.28 },
      }}
      transition={{
        ...rowSpring,
        delay: reduceMotion ? 0 : enterDelay,
        opacity: { duration: 0.18, delay: reduceMotion ? 0 : enterDelay },
        layout: rowSpring,
      }}
    >
      <label className="task-label">
        <span className="check-wrap">
          <input
            type="checkbox"
            checked={task.completed}
            onChange={event => onToggle(task, event.currentTarget.checked)}
          />
          <Check size={15} aria-hidden="true" />
          <span className="check-burst" aria-hidden="true" />
        </span>
        <span className="task-title">{task.title}</span>
      </label>
      <motion.button
        className="delete-button"
        type="button"
        aria-label={`Удалить задачу «${task.title}»`}
        onClick={() => onDelete(task)}
        whileTap={{ scale: 0.8, rotate: -9 }}
      >
        <Trash2 size={17} aria-hidden="true" />
      </motion.button>
    </motion.li>
  );
});
