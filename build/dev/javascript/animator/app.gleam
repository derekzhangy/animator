//// Animator -- an application for program-generated drawings.

import builtins
import data
import drawing
import editor
import errors
import gleam/float
import gleam/int
import gleam/list
import gleam/result
import gleam/string
import lustre
import lustre/attribute as attr
import lustre/effect.{type Effect}
import lustre/element.{type Element}
import lustre/element/html
import lustre/event
import parser
import render
import shape.{type Path}

/// Your app's public address, once you've deployed it in Problem 13, such as
/// "https://your-username.github.io/animator/".
pub const public_url = ""

/// Set to True if you would like your app's URL included in the course gallery.
pub const include_app_in_gallery = False

/// A link to your video from Problem 14, which anyone with the link can watch.
pub const video_url = ""

/// Set to True if you would like your video included in the course gallery.
pub const include_video_in_gallery = False

const default_code =
  "fn draw(shape_slider: Int) -> List(Path) {\n  [Path(Line(Point(0, 0), Point(100, 100)), 0, 10, 2)]\n}\n"

// ── Model ──────────────────────────────────────────────────────────────────────

pub type Model {
  Model(
    source: String,
    code_open: Bool,
    output: String,
    shape_slider: Int,
    speed: Float,
    drawings: List(#(String, String)),
    selected: String,
  )
}

pub type Msg {
  SetCode(String)
  SetShape(String)
  SetSpeed(String)
  SelectDrawing(String)
  NewDrawing
  ToggleCode
  Restart
}

// ── Init ───────────────────────────────────────────────────────────────────────

pub fn init(_flags: Nil) -> #(Model, Effect(Msg)) {
  let drawings = data.load_library()
  let selected = data.load_selected(drawings)

  let source =
    list.key_find(drawings, selected)
    |> result.unwrap(default_code)

  #(
    Model(
      source: source,
      code_open: True,
      output: "",
      shape_slider: 10,
      speed: 1.0,
      drawings: drawings,
      selected: selected,
    ),
    effect.batch([
      editor.mount(source, SetCode),
      effect.from(fn(dispatch) {
        render.set_speed(1.0)
        dispatch(SetCode(source))
      }),
    ]),
  )
}

// Parse and evaluate a draw function at the given shape-slider value, returning
// the rendered paths on success, or a human-readable message on failure.
fn run_source(shape_slider: Int, source: String) -> Result(List(Path), String) {
  case parser.parse_program(source, builtins.global_frame()) {
    Error(msg) -> Error(msg)
    Ok(program) ->
      drawing.try_draw(shape_slider, program)
      // Convert Error(EvalError) to Error(String) with a useful error message.
      |> result.map_error(errors.error_message)
  }
}

fn refresh_drawing(model: Model) -> #(Model, Effect(Msg)) {
  case run_source(model.shape_slider, model.source) {
    Ok(paths) -> {
      let rendered =
        list.map(paths, fn(path) { render.render_path(path, "#2563eb") })
      #(
        Model(..model, output: ""),
        effect.from(fn(_dispatch) { render.set_drawing(rendered) }),
      )
    }
    Error(message) -> #(
      Model(..model, output: message),
      effect.from(fn(_dispatch) { render.set_drawing([]) }),
    )
  }
}

// ── Update ─────────────────────────────────────────────────────────────────────
fn save_effect(model: Model) -> Effect(Msg) {
  effect.from(fn(_dispatch) {
    data.save_library(model.drawings, model.selected)
  })
}

fn open_drawing(
  model: Model,
  name: String,
  source: String,
) -> #(Model, Effect(Msg)) {
  let updated = Model(..model, selected: name, source: source)

  let #(evaluated, drawing_effect) = refresh_drawing(updated)

  #(
    evaluated,
    effect.batch([
      editor.mount(source, SetCode),
      drawing_effect,
      save_effect(evaluated),
    ]),
  )
}

pub fn update(model: Model, msg: Msg) -> #(Model, Effect(Msg)) {
  case msg {
    Restart -> #(model, effect.from(fn(_dispatch) { render.reset_clock() }))
    ToggleCode -> #(Model(..model, code_open: !model.code_open), effect.none())

    SetCode(text) -> {
      let drawings =
        list.map(model.drawings, fn(drawing) {
          let #(name, source) = drawing

          case name == model.selected {
            True -> #(name, text)
            False -> #(name, source)
          }
        })

      let updated = Model(..model, source: text, drawings: drawings)

      let #(evaluated, drawing_effect) = refresh_drawing(updated)

      #(
        evaluated,
        effect.batch([
          drawing_effect,
          save_effect(evaluated),
        ]),
      )
    }

    SetShape(text) -> {
      let value =
        int.parse(text)
        |> result.unwrap(model.shape_slider)

      refresh_drawing(Model(..model, shape_slider: value))
    }

    SetSpeed(text) -> {
      let rate = case float.parse(text) {
        Ok(value) -> value
        Error(_) ->
          int.parse(text)
          |> result.map(int.to_float)
          |> result.unwrap(model.speed)
      }

      #(
        Model(..model, speed: rate),
        effect.from(fn(_dispatch) { render.set_speed(rate) }),
      )
    }

    SelectDrawing(name) ->
      case name {
        "__new__" -> update(model, NewDrawing)

        _ ->
          case list.key_find(model.drawings, name) {
            Ok(source) -> open_drawing(model, name, source)
            Error(_) -> #(model, effect.none())
          }
      }

    NewDrawing -> {
      let name =
        data.prompt_drawing_name()
        |> string.trim

      case name {
        "" -> #(model, effect.none())

        _ ->
          case string.contains(name, "\n") || name == "__new__" {
            True -> #(
              Model(..model, output: "Please choose another drawing name."),
              effect.none(),
            )

            False ->
              case list.key_find(model.drawings, name) {
                Ok(source) -> open_drawing(model, name, source)

                Error(_) -> {
                  let drawings =
                    list.append(model.drawings, [#(name, default_code)])

                  open_drawing(
                    Model(..model, drawings: drawings),
                    name,
                    default_code,
                  )
                }
              }
          }
      }
    }
  }
}

fn view_library(model: Model) -> Element(Msg) {
  let options =
    list.map(model.drawings, fn(drawing) {
      let #(name, _) = drawing

      html.option(
        [
          attr.value(name),
          attr.selected(name == model.selected),
        ],
        name,
      )
    })

  html.div([], [
    html.label([attr.attribute("for", "drawing-select")], [
      html.text("Drawing: "),
    ]),
    html.select(
      [
        attr.id("drawing-select"),
        attr.attribute("data-test-id", "drawing-select"),
        event.on_change(SelectDrawing),
      ],
      list.append(options, [
        html.option([attr.value("__new__")], "+ New drawing"),
      ]),
    ),
  ])
}

// ── View ──────────────────────────────────────────────────────────────────
//
// Two side-by-side panes: the code editor on the left and its rendered output on
// the right. The code column can be hidden to expand the right pane.

pub fn view(model: Model) -> Element(Msg) {
  let app_class = case model.code_open {
    True -> "app"
    False -> "app code-hidden"
  }
  // The code column still exists even when hidden (CSS collapses it) so the
  // mounted CodeMirror editor keeps its state across show/hide.
  html.div([attr.class(app_class)], [
    html.div([attr.class("code-col")], [
      editor.view_panel(ToggleCode),
    ]),
    view_anim(model),
  ])
}

fn view_anim(model: Model) -> Element(Msg) {
  html.div([attr.class("canvas-area")], [
    view_reveal_code(model),
    view_library(model),
    view_controls(model),
    html.canvas([
      attr.id("animation-canvas"),
      attr.class("canvas"),
    ]),
    html.div([attr.class("studio-controls")], [
      html.button([event.on_click(Restart)], [html.text("Restart")]),
      element.unsafe_raw_html("", "div", [attr.id("neon-controls")], ""),
    ]),
    html.pre(
      [
        attr.class("output"),
        attr.attribute("role", "alert"),
      ],
      [html.text(model.output)],
    ),
  ])
}

// The button that brings the code column back, overlaid on the top-left of the
// right pane. Nothing is rendered while the column is already showing (its own
// header holds the button that hides it).
fn view_controls(model: Model) -> Element(Msg) {
  html.div([attr.class("controls")], [
    html.label([attr.attribute("for", "shape-slider")], [
      html.text("Shape: " <> int.to_string(model.shape_slider)),
    ]),
    html.input([
      attr.id("shape-slider"),
      attr.type_("range"),
      attr.attribute("data-test-id", "shape-slider"),
      attr.attribute("min", "0"),
      attr.attribute("max", "100"),
      attr.attribute("step", "1"),
      attr.value(int.to_string(model.shape_slider)),
      event.on_input(SetShape),
    ]),
    html.label([attr.attribute("for", "speed-slider")], [
      html.text("Speed: " <> float.to_string(model.speed)),
    ]),
    html.input([
      attr.id("speed-slider"),
      attr.type_("range"),
      attr.attribute("data-test-id", "speed-slider"),
      attr.attribute("min", "-5"),
      attr.attribute("max", "5"),
      attr.attribute("step", "0.1"),
      attr.value(float.to_string(model.speed)),
      event.on_input(SetSpeed),
    ]),
  ])
}

fn view_reveal_code(model: Model) -> Element(Msg) {
  case model.code_open {
    True -> element.none()

    False ->
      html.button(
        [
          attr.class("icon-btn reveal-code"),
          attr.attribute("title", "Show code"),
          event.on_click(ToggleCode),
        ],
        [html.text("⟩")],
      )
  }
}

// ── Main ───────────────────────────────────────────────────────────────────────

pub fn main() -> Nil {
  let app = lustre.application(init, update, view)
  let assert Ok(_) = lustre.start(app, "#app", Nil)
  Nil
}
