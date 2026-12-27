// ===================================
// ROBLOX BOOST - SUPABASE CONNECTION
// ===================================

const SUPABASE_URL = "https://unzncfmespkqlzbbsszb.supabase.co";

// Thay bằng Publishable key của bạn
const SUPABASE_KEY = "DAN_PUBLISHABLE_KEY_VAO_DAY";

const supabaseClient = window.supabase.createClient(
    SUPABASE_URL,
    SUPABASE_KEY
);

// ===================================
// KIỂM TRA KẾT NỐI
// ===================================

async function checkConnection() {
    const { data, error } = await supabaseClient
        .from("profiles")
        .select("id")
        .limit(1);

    if (error) {
        console.error("Lỗi kết nối:", error.message);
        return;
    }

    console.log("Roblox Boost đã kết nối Supabase!");
}

checkConnection();

// ===================================
// ĐĂNG KÝ TÀI KHOẢN
// ===================================

async function register(email, password, username) {
    const { data, error } = await supabaseClient.auth.signUp({
        email: email,
        password: password,
        options: {
            data: {
                username: username
            }
        }
    });

    if (error) {
        alert("Đăng ký thất bại: " + error.message);
        return;
    }

    alert("Đăng ký thành công! Hãy kiểm tra email nếu được yêu cầu xác nhận.");
    return data;
}

// ===================================
// ĐĂNG NHẬP
// ===================================

async function login(email, password) {
    const { data, error } = await supabaseClient.auth.signInWithPassword({
        email: email,
        password: password
    });

    if (error) {
        alert("Đăng nhập thất bại: " + error.message);
        return;
    }

    alert("Đăng nhập thành công!");
    return data;
}

// ===================================
// ĐĂNG XUẤT
// ===================================

async function logout() {
    const { error } = await supabaseClient.auth.signOut();

    if (error) {
        alert("Đăng xuất thất bại: " + error.message);
        return;
    }

    alert("Đã đăng xuất!");
}
