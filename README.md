<picture>
  <source media="(prefers-color-scheme: dark)" srcset=".github/images/banner-dark.svg">
  <img src=".github/images/banner.svg" alt="Typewaffle" width="100%">
</picture>

Typewaffle is a typing practice app for Windows. You type short passages while a pair of animated hands shows which finger to use for the next key. It times every run and keeps your results on your own computer.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset=".github/images/typing-dark.png">
  <img src=".github/images/typing.png" alt="Typing a passage. The current word is large in the middle of the screen, and the left index finger is reaching for the B key on the keyboard below." width="100%">
</picture>

<table>
  <tr>
    <td width="50%">
      <picture>
        <source media="(prefers-color-scheme: dark)" srcset=".github/images/menu-dark.png">
        <img src=".github/images/menu.png" alt="The main menu, with a wheel of themes next to a large Start button.">
      </picture>
    </td>
    <td width="50%">
      <picture>
        <source media="(prefers-color-scheme: dark)" srcset=".github/images/results-dark.png">
        <img src=".github/images/results.png" alt="The results screen, with a bar chart of split times next to speed and accuracy.">
      </picture>
    </td>
  </tr>
  <tr>
    <td align="center">Main menu</td>
    <td align="center">Results</td>
  </tr>
</table>

## Features

- 459 passages in 17 themes, including classics, science, code, dialogue and numbers
- Practice sets built from common words, random digits and the letters you miss most
- Hands that move to each key with the finger a touch typist would use, including Shift
- Each word has to be right before you can move on to the next one
- Live speed, accuracy, time and projected finish, shown next to your goal and an average typist
- Split times for each run and a graph of your speed over time
- A button to practice only the words you got wrong
- A form for adding your own passages
- Light and dark mode

## Install

Download the installer from the [latest release](https://github.com/getlowarc/typewaffle/releases/latest) and run it.

The installer is not signed, so Windows may show a "Windows protected your PC" message. Choose **More info**, then **Run anyway**.

To update, run the newer installer. Your times and settings are kept.

## Shortcuts

| Key | Where | What it does |
| --- | --- | --- |
| Up and Down | Menu | Turn the theme wheel |
| Enter | Menu, results | Start a passage |
| Tab | Typing, results | Restart the passage |
| Esc | Typing, results, settings | Go back |
| Ctrl + Backspace | Typing | Clear the current word |
| F11 | Anywhere | Full screen |

## Your data

Everything is saved as JSON in `Documents\Typewaffle`. The app has no accounts and does not upload anything.

| File | Contents |
| --- | --- |
| `times.json` | Every finished run |
| `settings.json` | Your settings |
| `passages.json` | Passages you have added |

## Run from source

You need [Node.js](https://nodejs.org) 22 or newer.

```
git clone https://github.com/getlowarc/typewaffle.git
cd typewaffle/desktop
npm install
npm start
```

| Command | What it does |
| --- | --- |
| `npm start` | Open the app |
| `npm run web` | Serve it to a browser at http://127.0.0.1:4747 |
| `npm test` | Run the tests |
| `npm run build` | Build the Windows installer into `dist` |

The app is plain JavaScript, HTML and CSS running in Electron, with no framework.

### Adding passages to the app

Each file in `desktop/corpus` is a theme, named after the file. Passages are a title line starting with `#`, then the text:

```
# Pancakes
Whisk the dry things in one bowl and the wet things in another.
```

## Folders

| Folder | Contents |
| --- | --- |
| `desktop` | The Windows app |
| `website` | The web version, not started yet |

## License

Typewaffle is free for noncommercial use under the [PolyForm Noncommercial License 1.0.0](LICENSE.md). Copyright 2026 Nolan Baxter.
