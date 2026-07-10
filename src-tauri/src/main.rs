/// 启动 Tauri 桌面窗口。
fn main() {
    tauri::Builder::default()
        .run(tauri::generate_context!())
        .expect("unable to run Ima2 Image Studio");
}
