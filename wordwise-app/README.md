# Wordwise App

This is an app-structured version of your `wordwise_v3.html` prototype.

## Structure

- `index.html` - app shell and page containers
- `src/styles.css` - all UI styling
- `src/data.js` - cards and quiz data
- `src/app.js` - app state and interaction logic

## Run locally

Because `npm` is unavailable in this environment, this version runs as a modular static app.

From the `wordwise-app` folder, start a static server:

```bash
python3 -m http.server 4173
```

Then open:

`http://localhost:4173`
