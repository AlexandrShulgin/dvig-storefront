import React from 'react';
import styles from './DesktopEmptyChatPrompts.module.css';

export interface PromptItem {
  id: string;
  label: string;
  text: string;
}

export const DESKTOP_PRODUCT_PROMPTS: PromptItem[] = [
  {
    id: 'in_stock',
    label: 'Ещё в наличии?',
    text: 'Здравствуйте! Этот товар ещё в наличии?',
  },
  {
    id: 'photo',
    label: 'Сделаете фото?',
    text: 'Здравствуйте! Сможете сделать дополнительные фотографии?',
  },
  {
    id: 'location',
    label: 'Где можно посмотреть?',
    text: 'Здравствуйте! Где и когда можно посмотреть?',
  },
  {
    id: 'compatibility',
    label: 'Проверите совместимость?',
    text: 'Здравствуйте! Поможете проверить совместимость с моим автомобилем?',
  },
];

export const DESKTOP_SUPPORT_PROMPTS: PromptItem[] = [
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
    label: 'У меня другой вопрос',
    text: 'Здравствуйте! Хочу оставить обращение в поддержку',
  },
];

export const DESKTOP_ASSISTANT_PROMPTS: PromptItem[] = [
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

interface DesktopEmptyChatPromptsProps {
  type?: 'product' | 'support' | 'assistant';
  onSelectPrompt: (promptId: string, text: string) => void;
  activePromptId?: string | null;
}

export const DesktopEmptyChatPrompts: React.FC<DesktopEmptyChatPromptsProps> = ({
  type = 'product',
  onSelectPrompt,
  activePromptId,
}) => {
  const list = type === 'support'
    ? DESKTOP_SUPPORT_PROMPTS
    : (type === 'assistant' ? DESKTOP_ASSISTANT_PROMPTS : DESKTOP_PRODUCT_PROMPTS);

  return (
    <div className={styles.container}>
      {list.map((item) => (
        <button
          key={item.id}
          type="button"
          className={`${styles.chip} ${activePromptId === item.id ? styles.chipActive : ''}`}
          onClick={() => onSelectPrompt(item.id, item.text)}
        >
          {item.label}
        </button>
      ))}
    </div>
  );
};

export default DesktopEmptyChatPrompts;
