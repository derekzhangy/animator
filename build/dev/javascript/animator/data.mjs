//# sourceMappingURL=data.mjs.map
import * as $list from "../gleam_stdlib/gleam/list.mjs";
import * as $result from "../gleam_stdlib/gleam/result.mjs";
import * as $string from "../gleam_stdlib/gleam/string.mjs";
import {
  storageGet as storage_get,
  storageSet as storage_set,
  promptDrawingName as prompt_drawing_name,
} from "./data_ffi.mjs";
import * as $examples from "./examples.mjs";
import { Ok, Empty as $Empty } from "./gleam.mjs";

export { prompt_drawing_name, storage_get, storage_set };

const source_prefix = "animator-source:";

const library_key = "animator-library";

const selected_key = "animator-selected";

export function load_library() {
  let $ = storage_get(library_key);
  if ($ instanceof Ok) {
    let names = $[0];
    let _pipe = names;
    let _pipe$1 = $string.split(_pipe, "\n");
    let _pipe$2 = $list.filter(_pipe$1, (name) => { return name !== ""; });
    return $list.map(
      _pipe$2,
      (name) => {
        let _block;
        let _pipe$3 = $list.key_find($examples.all, name);
        _block = $result.unwrap(_pipe$3, "");
        let fallback = _block;
        let _block$1;
        let _pipe$4 = storage_get(source_prefix + name);
        _block$1 = $result.unwrap(_pipe$4, fallback);
        let source = _block$1;
        return [name, source];
      },
    );
  } else {
    return $examples.all;
  }
}

export function load_selected(drawings) {
  let _block;
  if (drawings instanceof $Empty) {
    _block = "";
  } else {
    let name = drawings.head[0];
    _block = name;
  }
  let fallback = _block;
  let _block$1;
  let _pipe = storage_get(selected_key);
  _block$1 = $result.unwrap(_pipe, fallback);
  let selected = _block$1;
  let $ = $list.key_find(drawings, selected);
  if ($ instanceof Ok) {
    return selected;
  } else {
    return fallback;
  }
}

export function save_library(drawings, selected) {
  $list.each(
    drawings,
    (drawing) => {
      let name = drawing[0];
      let source = drawing[1];
      return storage_set(source_prefix + name, source);
    },
  );
  let _block;
  let _pipe = drawings;
  let _pipe$1 = $list.map(
    _pipe,
    (drawing) => {
      let name = drawing[0];
      return name;
    },
  );
  _block = $string.join(_pipe$1, "\n");
  let names = _block;
  storage_set(library_key, names);
  return storage_set(selected_key, selected);
}
