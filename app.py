"""Dash web application replicating a basic Shiny-style explorer."""
from __future__ import annotations

from textwrap import dedent

import pandas as pd
import plotly.express as px
from dash import Dash, Input, Output, dcc, html

# Load the iris dataset once at startup. Plotly Express already ships with it.
df = px.data.iris()

NUMERIC_COLUMNS = [c for c in df.columns if pd.api.types.is_numeric_dtype(df[c])]
SPECIES = sorted(df["species"].unique())

app = Dash(__name__, title="Iris Explorer")
server = app.server  # Expose the underlying WSGI app for production deployments.

app.layout = html.Div(
    className="app",
    children=[
        html.H1("Iris Explorer"),
        html.P(
            "Interactively explore the classic Fisher's Iris data set using "
            "an interface inspired by R Shiny."
        ),
        html.Div(
            className="controls",
            children=[
                html.Label("X axis"),
                dcc.Dropdown(
                    id="x-axis",
                    options=[{"label": col.replace("_", " "), "value": col} for col in NUMERIC_COLUMNS],
                    value="sepal_length",
                    clearable=False,
                ),
                html.Label("Y axis"),
                dcc.Dropdown(
                    id="y-axis",
                    options=[{"label": col.replace("_", " "), "value": col} for col in NUMERIC_COLUMNS],
                    value="petal_length",
                    clearable=False,
                ),
                html.Label("Species"),
                dcc.Checklist(
                    id="species",
                    options=[{"label": species.title(), "value": species} for species in SPECIES],
                    value=SPECIES.copy(),
                    inline=True,
                ),
                html.Label("Sepal length range"),
                dcc.RangeSlider(
                    id="sepal-range",
                    min=float(df["sepal_length"].min()),
                    max=float(df["sepal_length"].max()),
                    marks={int(v): str(int(v)) for v in df["sepal_length"].unique()},
                    step=0.1,
                    value=[float(df["sepal_length"].min()), float(df["sepal_length"].max())],
                    tooltip={"always_visible": False, "placement": "bottom"},
                ),
            ],
        ),
        html.Div(
            className="content",
            children=[
                dcc.Graph(id="scatter"),
                html.Pre(id="summary", className="summary"),
            ],
        ),
        html.Footer(
            dedent(
                """
                This demo shows how a Shiny-style workflow can be implemented using Dash.
                Use it as a starting point for porting more complex applications.
                """
            ).strip()
        ),
    ],
)


@app.callback(
    Output("scatter", "figure"),
    Output("summary", "children"),
    Input("x-axis", "value"),
    Input("y-axis", "value"),
    Input("species", "value"),
    Input("sepal-range", "value"),
)
def update_chart(x_axis: str, y_axis: str, species: list[str], sepal_range: list[float]):
    """Update the scatter plot and summary statistics based on the UI controls."""

    if not species:
        # Avoid empty graphs by short-circuiting when nothing is selected.
        return px.scatter(title="Select at least one species to display."), "No data selected."

    filtered = df[
        df["species"].isin(species)
        & df["sepal_length"].between(sepal_range[0], sepal_range[1])
    ]

    fig = px.scatter(
        filtered,
        x=x_axis,
        y=y_axis,
        color="species",
        title="Iris measurements",
        labels={
            x_axis: x_axis.replace("_", " "),
            y_axis: y_axis.replace("_", " "),
            "species": "Species",
        },
        hover_data={"species": True},
    )

    fig.update_layout(legend_title_text="Species", template="plotly_white")

    summary_df = (
        filtered.groupby("species")[[x_axis, y_axis]]
        .agg(["mean", "median", "std"])
        .round(2)
    )
    summary_df.columns = ["_".join(col).strip("_") for col in summary_df.columns]
    summary_df.reset_index(inplace=True)

    summary_text = "Summary statistics by species:\n\n" + summary_df.to_string(index=False)
    return fig, summary_text


if __name__ == "__main__":
    app.run_server(debug=True)
