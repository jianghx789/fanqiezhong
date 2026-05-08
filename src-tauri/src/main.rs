#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

use tauri::Manager;

#[tauri::command]
fn set_floating_mode(window: tauri::WebviewWindow) {
    let _ = window.set_size(tauri::Size::Logical(tauri::LogicalSize {
        width: 240.0,
        height: 90.0,
    }));
    let _ = window.set_always_on_top(true);
    let _ = window.set_decorations(false);
}

#[tauri::command]
fn set_normal_mode(window: tauri::WebviewWindow) {
    let _ = window.set_size(tauri::Size::Logical(tauri::LogicalSize {
        width: 600.0,
        height: 500.0,
    }));
    let _ = window.set_always_on_top(false);
    let _ = window.set_decorations(true);
}

fn main() {
    tauri::Builder::default()
        .invoke_handler(tauri::generate_handler![set_floating_mode, set_normal_mode])
        .plugin(tauri_plugin_opener::init())
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
