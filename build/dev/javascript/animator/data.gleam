//// The library of saved drawings. A drawing is a name and the source of its draw
//// function.

import examples
import gleam/list
import gleam/result
import gleam/string

// ── localStorage (data_ffi.mjs) ───────────────────────────────────────────────

/// The string stored in localStorage under key, or an Error if there isn't one.
@external(javascript, "./data_ffi.mjs", "storageGet")
pub fn storage_get(key: String) -> Result(String, Nil)

/// Store value in localStorage under key, replacing anything already there. If that
/// isn't possible, this logs the reason to the browser console.
@external(javascript, "./data_ffi.mjs", "storageSet")
pub fn storage_set(key: String, value: String) -> Nil

// ── The new-drawing prompt (data_ffi.mjs) ─────────────────────────────────────

/// Prompt the user to name a new drawing; "" (empty string) means they
/// cancelled or left it blank.
@external(javascript, "./data_ffi.mjs", "promptDrawingName")
pub fn prompt_drawing_name() -> String

const library_key = "animator-library"

const selected_key = "animator-selected"

const source_prefix = "animator-source:"

pub fn load_library() -> List(#(String, String)) {
  case storage_get(library_key) {
    Error(_) -> examples.all

    Ok(names) ->
      names
      |> string.split("\n")
      |> list.filter(fn(name) { name != "" })
      |> list.map(fn(name) {
        let fallback =
          list.key_find(examples.all, name)
          |> result.unwrap("")

        let source =
          storage_get(source_prefix <> name)
          |> result.unwrap(fallback)

        #(name, source)
      })
  }
}

pub fn load_selected(drawings: List(#(String, String))) -> String {
  let fallback = case drawings {
    [#(name, _), ..] -> name
    [] -> ""
  }

  let selected =
    storage_get(selected_key)
    |> result.unwrap(fallback)

  case list.key_find(drawings, selected) {
    Ok(_) -> selected
    Error(_) -> fallback
  }
}

pub fn save_library(
  drawings: List(#(String, String)),
  selected: String,
) -> Nil {
  // Save each drawing's source as plain text.
  list.each(drawings, fn(drawing) {
    let #(name, source) = drawing
    storage_set(source_prefix <> name, source)
  })

  let names =
    drawings
    |> list.map(fn(drawing) {
      let #(name, _) = drawing
      name
    })
    |> string.join("\n")

  storage_set(library_key, names)
  storage_set(selected_key, selected)
}
