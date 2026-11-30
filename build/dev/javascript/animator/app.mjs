//# sourceMappingURL=app.mjs.map
import * as $float from "../gleam_stdlib/gleam/float.mjs";
import * as $int from "../gleam_stdlib/gleam/int.mjs";
import * as $list from "../gleam_stdlib/gleam/list.mjs";
import * as $result from "../gleam_stdlib/gleam/result.mjs";
import * as $string from "../gleam_stdlib/gleam/string.mjs";
import * as $lustre from "../lustre/lustre.mjs";
import * as $attr from "../lustre/lustre/attribute.mjs";
import * as $effect from "../lustre/lustre/effect.mjs";
import * as $element from "../lustre/lustre/element.mjs";
import * as $html from "../lustre/lustre/element/html.mjs";
import * as $event from "../lustre/lustre/event.mjs";
import * as $builtins from "./builtins.mjs";
import * as $data from "./data.mjs";
import * as $drawing from "./drawing.mjs";
import * as $editor from "./editor.mjs";
import * as $errors from "./errors.mjs";
import {
  Ok,
  List$Empty$const as $List$Empty$const,
  prepend as listPrepend,
  CustomType as $CustomType,
  makeError,
} from "./gleam.mjs";
import * as $parser from "./parser.mjs";
import * as $render from "./render.mjs";
import * as $shape from "./shape.mjs";

const FILEPATH = "src/app.gleam";

export class Model extends $CustomType {
  constructor(source, code_open, output, shape_slider, speed, drawings, selected) {
    super();
    this.source = source;
    this.code_open = code_open;
    this.output = output;
    this.shape_slider = shape_slider;
    this.speed = speed;
    this.drawings = drawings;
    this.selected = selected;
  }
}
export const Model$Model = (source, code_open, output, shape_slider, speed, drawings, selected) =>
  new Model(source, code_open, output, shape_slider, speed, drawings, selected);
export const Model$isModel = (value) => value instanceof Model;
export const Model$Model$source = (value) => value.source;
export const Model$Model$0 = (value) => value.source;
export const Model$Model$code_open = (value) => value.code_open;
export const Model$Model$1 = (value) => value.code_open;
export const Model$Model$output = (value) => value.output;
export const Model$Model$2 = (value) => value.output;
export const Model$Model$shape_slider = (value) => value.shape_slider;
export const Model$Model$3 = (value) => value.shape_slider;
export const Model$Model$speed = (value) => value.speed;
export const Model$Model$4 = (value) => value.speed;
export const Model$Model$drawings = (value) => value.drawings;
export const Model$Model$5 = (value) => value.drawings;
export const Model$Model$selected = (value) => value.selected;
export const Model$Model$6 = (value) => value.selected;

export class SetCode extends $CustomType {
  constructor($0) {
    super();
    this[0] = $0;
  }
}
export const Msg$SetCode = ($0) => new SetCode($0);
export const Msg$isSetCode = (value) => value instanceof SetCode;
export const Msg$SetCode$0 = (value) => value[0];

export class SetShape extends $CustomType {
  constructor($0) {
    super();
    this[0] = $0;
  }
}
export const Msg$SetShape = ($0) => new SetShape($0);
export const Msg$isSetShape = (value) => value instanceof SetShape;
export const Msg$SetShape$0 = (value) => value[0];

export class SetSpeed extends $CustomType {
  constructor($0) {
    super();
    this[0] = $0;
  }
}
export const Msg$SetSpeed = ($0) => new SetSpeed($0);
export const Msg$isSetSpeed = (value) => value instanceof SetSpeed;
export const Msg$SetSpeed$0 = (value) => value[0];

export class SelectDrawing extends $CustomType {
  constructor($0) {
    super();
    this[0] = $0;
  }
}
export const Msg$SelectDrawing = ($0) => new SelectDrawing($0);
export const Msg$isSelectDrawing = (value) => value instanceof SelectDrawing;
export const Msg$SelectDrawing$0 = (value) => value[0];

export class NewDrawing extends $CustomType {}
export const Msg$NewDrawing$const = new NewDrawing();
export const Msg$NewDrawing = () => Msg$NewDrawing$const;
export const Msg$isNewDrawing = (value) => value instanceof NewDrawing;

export class ToggleCode extends $CustomType {}
export const Msg$ToggleCode$const = new ToggleCode();
export const Msg$ToggleCode = () => Msg$ToggleCode$const;
export const Msg$isToggleCode = (value) => value instanceof ToggleCode;

export class Restart extends $CustomType {}
export const Msg$Restart$const = new Restart();
export const Msg$Restart = () => Msg$Restart$const;
export const Msg$isRestart = (value) => value instanceof Restart;

const default_code = "fn draw(shape_slider: Int) -> List(Path) {\n  [Path(Line(Point(0, 0), Point(100, 100)), 0, 10, 2)]\n}\n";

/**
 * Your app's public address, once you've deployed it in Problem 13, such as
 * "https://your-username.github.io/animator/".
 */
export const public_url = "";

/**
 * Set to True if you would like your app's URL included in the course gallery.
 */
export const include_app_in_gallery = false;

/**
 * A link to your video from Problem 14, which anyone with the link can watch.
 */
export const video_url = "";

/**
 * Set to True if you would like your video included in the course gallery.
 */
export const include_video_in_gallery = false;

export function init(_) {
  let drawings = $data.load_library();
  let selected = $data.load_selected(drawings);
  let _block;
  let _pipe = $list.key_find(drawings, selected);
  _block = $result.unwrap(_pipe, default_code);
  let source = _block;
  return [
    new Model(source, true, "", 10, 1.0, drawings, selected),
    $effect.batch(
      listPrepend(
        $editor.mount(source, (var0) => { return new SetCode(var0); }),
        listPrepend(
          $effect.from(
            (dispatch) => {
              $render.set_speed(1.0);
              return dispatch(new SetCode(source));
            },
          ),
          $List$Empty$const,
        ),
      ),
    ),
  ];
}

function run_source(shape_slider, source) {
  let $ = $parser.parse_program(source, $builtins.global_frame());
  if ($ instanceof Ok) {
    let program = $[0];
    let _pipe = $drawing.try_draw(shape_slider, program);
    return $result.map_error(_pipe, $errors.error_message);
  } else {
    return $;
  }
}

function refresh_drawing(model) {
  let $ = run_source(model.shape_slider, model.source);
  if ($ instanceof Ok) {
    let paths = $[0];
    let rendered = $list.map(
      paths,
      (path) => { return $render.render_path(path, "#2563eb"); },
    );
    return [
      new Model(
        model.source,
        model.code_open,
        "",
        model.shape_slider,
        model.speed,
        model.drawings,
        model.selected,
      ),
      $effect.from((_) => { return $render.set_drawing(rendered); }),
    ];
  } else {
    let message = $[0];
    return [
      new Model(
        model.source,
        model.code_open,
        message,
        model.shape_slider,
        model.speed,
        model.drawings,
        model.selected,
      ),
      $effect.from((_) => { return $render.set_drawing($List$Empty$const); }),
    ];
  }
}

function save_effect(model) {
  return $effect.from(
    (_) => { return $data.save_library(model.drawings, model.selected); },
  );
}

function open_drawing(model, name, source) {
  let updated = new Model(
    source,
    model.code_open,
    model.output,
    model.shape_slider,
    model.speed,
    model.drawings,
    name,
  );
  let $ = refresh_drawing(updated);
  let evaluated = $[0];
  let drawing_effect = $[1];
  return [
    evaluated,
    $effect.batch(
      listPrepend(
        $editor.mount(source, (var0) => { return new SetCode(var0); }),
        listPrepend(
          drawing_effect,
          listPrepend(save_effect(evaluated), $List$Empty$const),
        ),
      ),
    ),
  ];
}

export function update(loop$model, loop$msg) {
  while (true) {
    let model = loop$model;
    let msg = loop$msg;
    if (msg instanceof SetCode) {
      let text = msg[0];
      let drawings = $list.map(
        model.drawings,
        (drawing) => {
          let name = drawing[0];
          let source = drawing[1];
          let $ = name === model.selected;
          if ($) {
            return [name, text];
          } else {
            return [name, source];
          }
        },
      );
      let updated = new Model(
        text,
        model.code_open,
        model.output,
        model.shape_slider,
        model.speed,
        drawings,
        model.selected,
      );
      let $ = refresh_drawing(updated);
      let evaluated = $[0];
      let drawing_effect = $[1];
      return [
        evaluated,
        $effect.batch(
          listPrepend(
            drawing_effect,
            listPrepend(save_effect(evaluated), $List$Empty$const),
          ),
        ),
      ];
    } else if (msg instanceof SetShape) {
      let text = msg[0];
      let _block;
      let _pipe = $int.parse(text);
      _block = $result.unwrap(_pipe, model.shape_slider);
      let value = _block;
      return refresh_drawing(
        new Model(
          model.source,
          model.code_open,
          model.output,
          value,
          model.speed,
          model.drawings,
          model.selected,
        ),
      );
    } else if (msg instanceof SetSpeed) {
      let text = msg[0];
      let _block;
      let $ = $float.parse(text);
      if ($ instanceof Ok) {
        let value = $[0];
        _block = value;
      } else {
        let _pipe = $int.parse(text);
        let _pipe$1 = $result.map(_pipe, $int.to_float);
        _block = $result.unwrap(_pipe$1, model.speed);
      }
      let rate = _block;
      return [
        new Model(
          model.source,
          model.code_open,
          model.output,
          model.shape_slider,
          rate,
          model.drawings,
          model.selected,
        ),
        $effect.from((_) => { return $render.set_speed(rate); }),
      ];
    } else if (msg instanceof SelectDrawing) {
      let name = msg[0];
      if (name === "__new__") {
        loop$model = model;
        loop$msg = Msg$NewDrawing$const;
      } else {
        let $ = $list.key_find(model.drawings, name);
        if ($ instanceof Ok) {
          let source = $[0];
          return open_drawing(model, name, source);
        } else {
          return [model, $effect.none()];
        }
      }
    } else if (msg instanceof NewDrawing) {
      let _block;
      let _pipe = $data.prompt_drawing_name();
      _block = $string.trim(_pipe);
      let name = _block;
      if (name === "") {
        return [model, $effect.none()];
      } else {
        let $ = $string.contains(name, "\n") || (name === "__new__");
        if ($) {
          return [
            new Model(
              model.source,
              model.code_open,
              "Please choose another drawing name.",
              model.shape_slider,
              model.speed,
              model.drawings,
              model.selected,
            ),
            $effect.none(),
          ];
        } else {
          let $1 = $list.key_find(model.drawings, name);
          if ($1 instanceof Ok) {
            let source = $1[0];
            return open_drawing(model, name, source);
          } else {
            let drawings = $list.append(
              model.drawings,
              listPrepend([name, default_code], $List$Empty$const),
            );
            return open_drawing(
              new Model(
                model.source,
                model.code_open,
                model.output,
                model.shape_slider,
                model.speed,
                drawings,
                model.selected,
              ),
              name,
              default_code,
            );
          }
        }
      }
    } else if (msg instanceof ToggleCode) {
      return [
        new Model(
          model.source,
          !model.code_open,
          model.output,
          model.shape_slider,
          model.speed,
          model.drawings,
          model.selected,
        ),
        $effect.none(),
      ];
    } else {
      return [model, $effect.from((_) => { return $render.reset_clock(); })];
    }
  }
}

function view_library(model) {
  let options = $list.map(
    model.drawings,
    (drawing) => {
      let name = drawing[0];
      return $html.option(
        listPrepend(
          $attr.value(name),
          listPrepend(
            $attr.selected(name === model.selected),
            $List$Empty$const,
          ),
        ),
        name,
      );
    },
  );
  return $html.div(
    $List$Empty$const,
    listPrepend(
      $html.label(
        listPrepend($attr.attribute("for", "drawing-select"), $List$Empty$const),
        listPrepend($html.text("Drawing: "), $List$Empty$const),
      ),
      listPrepend(
        $html.select(
          listPrepend(
            $attr.id("drawing-select"),
            listPrepend(
              $attr.attribute("data-test-id", "drawing-select"),
              listPrepend(
                $event.on_change((var0) => { return new SelectDrawing(var0); }),
                $List$Empty$const,
              ),
            ),
          ),
          $list.append(
            options,
            listPrepend(
              $html.option(
                listPrepend($attr.value("__new__"), $List$Empty$const),
                "+ New drawing",
              ),
              $List$Empty$const,
            ),
          ),
        ),
        $List$Empty$const,
      ),
    ),
  );
}

function view_controls(model) {
  return $html.div(
    listPrepend($attr.class$("controls"), $List$Empty$const),
    listPrepend(
      $html.label(
        listPrepend($attr.attribute("for", "shape-slider"), $List$Empty$const),
        listPrepend(
          $html.text("Shape: " + $int.to_string(model.shape_slider)),
          $List$Empty$const,
        ),
      ),
      listPrepend(
        $html.input(
          listPrepend(
            $attr.id("shape-slider"),
            listPrepend(
              $attr.type_("range"),
              listPrepend(
                $attr.attribute("data-test-id", "shape-slider"),
                listPrepend(
                  $attr.attribute("min", "0"),
                  listPrepend(
                    $attr.attribute("max", "100"),
                    listPrepend(
                      $attr.attribute("step", "1"),
                      listPrepend(
                        $attr.value($int.to_string(model.shape_slider)),
                        listPrepend(
                          $event.on_input(
                            (var0) => { return new SetShape(var0); },
                          ),
                          $List$Empty$const,
                        ),
                      ),
                    ),
                  ),
                ),
              ),
            ),
          ),
        ),
        listPrepend(
          $html.label(
            listPrepend(
              $attr.attribute("for", "speed-slider"),
              $List$Empty$const,
            ),
            listPrepend(
              $html.text("Speed: " + $float.to_string(model.speed)),
              $List$Empty$const,
            ),
          ),
          listPrepend(
            $html.input(
              listPrepend(
                $attr.id("speed-slider"),
                listPrepend(
                  $attr.type_("range"),
                  listPrepend(
                    $attr.attribute("data-test-id", "speed-slider"),
                    listPrepend(
                      $attr.attribute("min", "-5"),
                      listPrepend(
                        $attr.attribute("max", "5"),
                        listPrepend(
                          $attr.attribute("step", "0.1"),
                          listPrepend(
                            $attr.value($float.to_string(model.speed)),
                            listPrepend(
                              $event.on_input(
                                (var0) => { return new SetSpeed(var0); },
                              ),
                              $List$Empty$const,
                            ),
                          ),
                        ),
                      ),
                    ),
                  ),
                ),
              ),
            ),
            $List$Empty$const,
          ),
        ),
      ),
    ),
  );
}

function view_reveal_code(model) {
  let $ = model.code_open;
  if ($) {
    return $element.none();
  } else {
    return $html.button(
      listPrepend(
        $attr.class$("icon-btn reveal-code"),
        listPrepend(
          $attr.attribute("title", "Show code"),
          listPrepend($event.on_click(Msg$ToggleCode$const), $List$Empty$const),
        ),
      ),
      listPrepend($html.text("⟩"), $List$Empty$const),
    );
  }
}

function view_anim(model) {
  return $html.div(
    listPrepend($attr.class$("canvas-area"), $List$Empty$const),
    listPrepend(
      view_reveal_code(model),
      listPrepend(
        view_library(model),
        listPrepend(
          view_controls(model),
          listPrepend(
            $html.canvas(
              listPrepend(
                $attr.id("animation-canvas"),
                listPrepend($attr.class$("canvas"), $List$Empty$const),
              ),
            ),
            listPrepend(
              $html.div(
                listPrepend($attr.class$("studio-controls"), $List$Empty$const),
                listPrepend(
                  $html.button(
                    listPrepend(
                      $event.on_click(Msg$Restart$const),
                      $List$Empty$const,
                    ),
                    listPrepend($html.text("Restart"), $List$Empty$const),
                  ),
                  listPrepend(
                    $element.unsafe_raw_html(
                      "",
                      "div",
                      listPrepend($attr.id("neon-controls"), $List$Empty$const),
                      "",
                    ),
                    $List$Empty$const,
                  ),
                ),
              ),
              listPrepend(
                $html.pre(
                  listPrepend(
                    $attr.class$("output"),
                    listPrepend(
                      $attr.attribute("role", "alert"),
                      $List$Empty$const,
                    ),
                  ),
                  listPrepend($html.text(model.output), $List$Empty$const),
                ),
                $List$Empty$const,
              ),
            ),
          ),
        ),
      ),
    ),
  );
}

export function view(model) {
  let _block;
  let $ = model.code_open;
  if ($) {
    _block = "app";
  } else {
    _block = "app code-hidden";
  }
  let app_class = _block;
  return $html.div(
    listPrepend($attr.class$(app_class), $List$Empty$const),
    listPrepend(
      $html.div(
        listPrepend($attr.class$("code-col"), $List$Empty$const),
        listPrepend($editor.view_panel(Msg$ToggleCode$const), $List$Empty$const),
      ),
      listPrepend(view_anim(model), $List$Empty$const),
    ),
  );
}

export function main() {
  let app = $lustre.application(init, update, view);
  let $ = $lustre.start(app, "#app", undefined);
  if (!($ instanceof Ok)) {
    throw makeError(
      "let_assert",
      FILEPATH,
      "app",
      375,
      "main",
      "Pattern match failed, no pattern matched the value.",
      {
        value: $,
        start: 10630,
        end: 10679,
        pattern_start: 10641,
        pattern_end: 10646
      }
    )
  }
  return undefined;
}
