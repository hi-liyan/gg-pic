/// 应用配置模块在二进制入口中编译，供 Tauri 命令宏生成本地辅助项。
mod config;
/// Tauri 命令模块在二进制入口中编译，避免命令宏跨 crate 导入限制。
mod commands;
/// OpenAI 兼容供应商请求模块。
mod provider;

use commands::{
    get_app_config, refresh_provider_models, save_preferences, save_provider_config,
};
use config::ConfigRepository;
use tauri::Manager;

/// 启动 Tauri 桌面窗口并注册应用配置命令。
fn main() {
    tauri::Builder::default()
        .setup(|app| {
            // 配置文件固定保存到当前应用的数据目录。
            let app_data_dir = app.path().app_data_dir()?;
            app.manage(ConfigRepository::new(app_data_dir));
            Ok(())
        })
        .invoke_handler(tauri::generate_handler![
            get_app_config,
            save_preferences,
            save_provider_config,
            refresh_provider_models
        ])
        .run(tauri::generate_context!())
        .expect("unable to run Ima2 Image Studio");
}
