import React from 'react';
import styles from './EmptyChatPrompts.module.css';

export interface PromptItem {
  id: string;
  label: string;
  text: string;
}

export const PRODUCT_PROMPTS_LIST: PromptItem[] = [
  {
    id: 'in_stock',
    label: 'Ещё в наличии?',
    text: 'Здравствуйте! Этот товар ещё в наличии?',
  },
  {
    id: 'compatibility',
    label: 'Проверите совместимость?',
    text: 'Здравствуйте! Поможете проверить совместимость с моим автомобилем?',
  },
  {
    id: 'location',
    label: 'Где можно посмотреть?',
    text: 'Здравствуйте! Где и когда можно посмотреть?',
  },
  {
    id: 'photo',
    label: 'Сделаете фото?',
    text: 'Здравствуйте! Сможете сделать дополнительные фотографии?',
  },
];

export const SUPPORT_PROMPTS_LIST: PromptItem[] = [
  {
    id: 'order',
    label: 'Вопрос по заказу',
    text: 'Здравствуйте! У меня вопрос по заказу',
  },
  {
    id: 'return',
    label: 'Вопрос по возврату',
    text: 'Здравствуйте! У меня вопрос по возврату',
  },
  {
    id: 'complaint',
    label: 'Пожаловаться',
    text: 'Здравствуйте! Я хотел бы оставить жалобу',
  },
  {
    id: 'other',
    label: 'Другой вопрос',
    text: 'Здравствуйте! Хочу оставить обращение в поддержку',
  },
];

export const ASSISTANT_PROMPTS_LIST: PromptItem[] = [
  {
    id: 'selection',
    label: 'Запросить подбор',
    text: 'Здравствуйте! Мне требуется помощь с подбором запчастей',
  },
  {
    id: 'compatibility_assistant',
    label: 'Проверить совместимость',
    text: 'Здравствуйте! Проверьте пожалуйста совместимость запчастей с моим автомобилем',
  },
];

export const PROMPTS_LIST = PRODUCT_PROMPTS_LIST;

interface EmptyChatPromptsProps {
  activePromptId?: string | null;
  onSelectPrompt: (promptId: string, text: string) => void;
  type?: 'product' | 'support' | 'assistant';
}

export const EmptyChatPrompts: React.FC<EmptyChatPromptsProps> = ({
  activePromptId,
  onSelectPrompt,
  type = 'product',
}) => {
  const list = type === 'support' 
    ? SUPPORT_PROMPTS_LIST 
    : (type === 'assistant' ? ASSISTANT_PROMPTS_LIST : PRODUCT_PROMPTS_LIST);

  const row1 = list.slice(0, 2);
  const row2 = list.slice(2, 4);

  return (
    <div className={styles.container}>
      <div className={styles.row}>
        {row1.map((item) => (
          <button
            key={item.id}
            type="button"
            className={`${styles.pillButton} ${
              activePromptId === item.id ? styles.pillButtonActive : ''
            }`}
            onClick={() => onSelectPrompt(item.id, item.text)}
          >
            {item.label}
          </button>
        ))}
      </div>

      {row2.length > 0 && (
        <div className={styles.row}>
          {row2.map((item) => (
            <button
              key={item.id}
              type="button"
              className={`${styles.pillButton} ${
                activePromptId === item.id ? styles.pillButtonActive : ''
              }`}
              onClick={() => onSelectPrompt(item.id, item.text)}
            >
              {item.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

export default EmptyChatPrompts;
