# Siny

This repository demonstrates how to port a simple [R Shiny](https://shiny.posit.co/) style
application to another popular web framework—in this case [Dash](https://dash.plotly.com/).
The app lets you explore Fisher's classic Iris data set with controls equivalent to a
basic Shiny dashboard.

## Features

- Interactive scatter plot with configurable x/y axes.
- Species checklist filter and sepal length range slider.
- Automatically updated summary statistics rendered alongside the visualization.

## Getting started

1. Create a virtual environment and install the dependencies:

   ```bash
   python -m venv .venv
   source .venv/bin/activate
   pip install -r requirements.txt
   ```

2. Launch the Dash development server:

   ```bash
   python app.py
   ```

3. Visit <http://127.0.0.1:8050> in your browser to interact with the app.

## Deploying

The Dash instance exposes a WSGI `server` object (`app.server`) that can be used to
deploy the application to most PaaS providers (Heroku, Render, etc.) or hosted behind
a production-ready server such as Gunicorn.
