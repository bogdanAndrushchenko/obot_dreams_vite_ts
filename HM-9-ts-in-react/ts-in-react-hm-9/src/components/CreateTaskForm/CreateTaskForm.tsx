import React, {useEffect} from 'react';

import {useForm} from 'react-hook-form';
import {z} from 'zod';
import {zodResolver} from '@hookform/resolvers/zod';

import {listTasks, createTask} from "../../api/tasksApi.ts"
import styles from './CreateTaskForm.module.scss';

export const createTaskSchema = z.object({
  title: z.string().min(3, {message: 'Title is required'}).max(120, {message: 'Title is too long'}),
  description: z.string().max(255, {message: 'Description is too long'}).or(z.literal('')).optional(),
  status: z.enum(['todo', 'in-progress', 'done']),
  priority: z.enum(['low', 'medium', 'high']),
  deadline: z.string().optional().refine((val) => {
    if (!val) return true;
    const provided = new Date(val + 'T00:00:00');
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return provided >= today;
  }, {message: 'Deadline cannot be in the past'}),
  createdAt: z.string().optional()
});

export type TaskPayload = z.infer<typeof createTaskSchema> & { createdAt?: string };

type Props = {
  onCreate?: (task: TaskPayload) => void;
};

const CreateTaskForm: React.FC<Props> = ({onCreate}) => {
  const {
    register,
    handleSubmit,
    formState: {errors, isValid, isSubmitting},
    reset,
  } = useForm<TaskPayload>({
    resolver: zodResolver(createTaskSchema),
    mode: 'onChange',
    defaultValues: {
      title: '',
      description: '',
      status: 'todo',
      priority: 'medium',
      deadline: undefined,
    },
  });

  const onSubmit = async (data: TaskPayload) => {
    console.log('Submitting task:', data);
    const payload: TaskPayload = {
      ...data,
      createdAt: new Date().toISOString(),
    };
    try {
      await createTask(payload);
    } catch (err) {
      console.error(err);
      alert('Failed to create task. See console for details.');
    }
    if (onCreate) onCreate(payload);
    reset();
  };

  useEffect(() => {
    const fetchTasks = async () => {
      try {
        const tasks = await listTasks();
        console.log('Existing tasks:', tasks);
      } catch (error) {
        console.error('Error fetching tasks:', error);
      }
    };
    fetchTasks().finally()
  })

  return (
    <form className={styles.form} onSubmit={handleSubmit(onSubmit)} noValidate>
      <div className={styles.field}>
        <label htmlFor="title">Title</label>
        <input id="title" type="text" {...register('title')} className={errors.title ? styles.errorInput : ''}/>
        {errors.title && <div className={styles.errorText}>{String(errors.title.message)}</div>}
      </div>

      <div className={styles.field}>
        <label htmlFor="description">Description</label>
        <textarea id="description" rows={3} {...register('description')} className={errors.description ? styles.errorInput : ''}/>
        {errors.description && <div className={styles.errorText}>{String(errors.description.message)}</div>}
      </div>

      <div className={styles.row}>
        <div className={styles.field}>
          <label htmlFor="status">Status</label>
          <select id="status" {...register('status')} className={errors.status ? styles.errorInput : ''}>
            <option value="todo">Todo</option>
            <option value="in-progress">In Progress</option>
            <option value="done">Done</option>
          </select>
          {errors.status && <div className={styles.errorText}>{String(errors.status.message)}</div>}
        </div>

        <div className={styles.field}>
          <label htmlFor="priority">Priority</label>
          <select id="priority" {...register('priority')} className={errors.priority ? styles.errorInput : ''}>
            <option value="low">Low</option>
            <option value="medium">Medium</option>
            <option value="high">High</option>
          </select>
          {errors.priority && <div className={styles.errorText}>{String(errors.priority.message)}</div>}
        </div>
      </div>

      <div className={styles.field}>
        <label htmlFor="deadline">Due date</label>
        <input id="deadline" type="date" {...register('deadline')} className={errors.deadline ? styles.errorInput : ''}/>
        {errors.deadline && <div className={styles.errorText}>{String(errors.deadline.message)}</div>}
      </div>

      <div className={styles.actions}>
        <button type="submit" disabled={!isValid || isSubmitting}>Create task</button>
      </div>
    </form>
  );
};

export default CreateTaskForm;