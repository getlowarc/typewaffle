import { button, confirmButton, dialog, field, select, textInput, textArea } from '../ui.js';
import { savePassage, deletePassage, themes } from '../state.js';

const NEW_THEME = 'New theme';

export function passageForm({ passage, onSaved }) {
  let theme = passage?.theme ?? themes()[0];

  const finish = async (work) => {
    await work;
    form.close();
    onSaved();
  };
  const check = () => {
    save.disabled = ![title, text, ...(theme === NEW_THEME ? [newTheme] : [])].every((input) => input.value.trim());
  };

  const title = textInput({ value: passage?.title ?? '', maxlength: 80, onInput: check });
  const text = textArea({ value: passage?.text ?? '', maxlength: 5000, spellcheck: 'true', onInput: check });
  const newTheme = textInput({ maxlength: 40, onInput: check });
  const newThemeField = field('Theme name', newTheme);
  newThemeField.hidden = true;

  const save = button({
    label: 'Save', kind: 'primary',
    onClick: () => {
      const typed = newTheme.value.trim();
      // "music" joins Music instead of making a second theme.
      const name = theme === NEW_THEME ? themes().find((t) => t.toLowerCase() === typed.toLowerCase()) ?? typed : theme;
      finish(savePassage({ id: passage?.id, theme: name, title: title.value, text: text.value }));
    },
  });

  const form = dialog({
    title: passage ? 'Edit passage' : 'New passage',
    body: [
      field('Title', title),
      field('Theme', select({
        options: [...themes(), NEW_THEME], value: theme,
        onChange: (next) => {
          theme = next;
          newThemeField.hidden = next !== NEW_THEME;
          if (next === NEW_THEME) newTheme.focus();
          check();
        },
      })),
      newThemeField,
      field('Passage', text),
    ],
    actions: [save, passage && confirmButton({ label: 'Delete', onConfirm: () => finish(deletePassage(passage.id)) })].filter(Boolean),
  });
  check();
  title.focus();
}
