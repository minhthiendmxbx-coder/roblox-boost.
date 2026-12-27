
// =====================================
// ROBLOX BOOST - AUTH SYSTEM
// =====================================

const SUPABASE_URL = "https://unzncfmespkqlzbbsszb.supabase.co";
const SUPABASE_KEY = "sb_publishable_0XAKCQ8oCi4gq6OL-bj1qg_y69D_R4C";

const supabaseClient = window.supabase.createClient(
    SUPABASE_URL,
    SUPABASE_KEY
);

let isRegisterMode = false;

// Các phần tử giao diện
const authSection = document.getElementById("authSection");
const authForm = document.getElementById("authForm");
const authTitle = document.getElementById("authTitle");
const authDescription = document.getElementById("authDescription");
const authSubmit = document.getElementById("authSubmit");
const switchAuth = document.getElementById("switchAuth");
const authMessage = document.getElementById("authMessage");
const usernameGroup = document.getElementById("usernameGroup");

const mainMenu = document.getElementById("mainMenu");
const pageContent = document.getElementById("pageContent");
const adminMenuBtn = document.getElementById("adminMenuBtn");

let currentRole = null;

// =====================================
// HIỂN THỊ GIAO DIỆN
// =====================================

function showLoggedInUI(profile) {
    currentRole = profile.role;

    authSection.style.display = "none";
    mainMenu.style.display = "flex";
    pageContent.style.display = "block";

    document.querySelector(".hero").style.display = "none";
    document.querySelector(".features").style.display = "none";

    document.getElementById("loginBtn").style.display = "none";

    adminMenuBtn.style.display =
        profile.role === "admin" ? "block" : "none";

    showPage("home");
}

// =====================================
// CHUYỂN TRANG
// =====================================

function showPage(page) {
    const pages = {
        home: "homePage",
        orders: "ordersPage",
        history: "historyPage",
        account: "accountPage",
        admin: "adminPage"
    };

    if (page === "admin" && currentRole !== "admin") {
        alert("Bạn không có quyền truy cập!");
        return;
    }

    Object.values(pages).forEach(id => {
        document.getElementById(id).style.display = "none";
    });

    const target = pages[page];

    if (target) {
        document.getElementById(target).style.display = "block";
    }
}

// Cho phép các nút HTML gọi hàm
window.showPage = showPage;

// =====================================
// MỞ ĐĂNG NHẬP / ĐĂNG KÝ
// =====================================

document.getElementById("loginBtn").addEventListener("click", () => {
    authSection.style.display = "flex";
    authSection.scrollIntoView({ behavior: "smooth" });
    setAuthMode(false);
});

document.getElementById("startBtn").addEventListener("click", () => {
    authSection.style.display = "flex";
    authSection.scrollIntoView({ behavior: "smooth" });
    setAuthMode(true);
});

// =====================================
// CHUYỂN CHẾ ĐỘ ĐĂNG NHẬP
// =====================================

function setAuthMode(register) {
    isRegisterMode = register;
    authMessage.textContent = "";

    authTitle.textContent = register
        ? "TẠO TÀI KHOẢN"
        : "ĐĂNG NHẬP";

    authDescription.textContent = register
        ? "Tham gia Roblox Boost ngay hôm nay"
        : "Chào mừng trở lại Roblox Boost";

    authSubmit.textContent = register ? "ĐĂNG KÝ" : "ĐĂNG NHẬP";

    usernameGroup.style.display = register ? "block" : "none";

    switchAuth.textContent = register
        ? "Đã có tài khoản? Đăng nhập"
        : "Chưa có tài khoản? Đăng ký";

    document.getElementById("username").required = register;

    document.getElementById("password").autocomplete =
        register ? "new-password" : "current-password";
}

switchAuth.addEventListener("click", () => {
    setAuthMode(!isRegisterMode);
});

// =====================================
// LẤY PROFILE
// =====================================

async function loadProfile(user) {
    const { data: profile, error } = await supabaseClient
        .from("profiles")
        .select("username, role")
        .eq("id", user.id)
        .single();

    if (error) throw error;

    showLoggedInUI(profile);
}

// =====================================
// ĐĂNG KÝ / ĐĂNG NHẬP
// =====================================

authForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    const email = document.getElementById("email").value.trim();
    const password = document.getElementById("password").value;
    const username = document.getElementById("username").value.trim();

    authSubmit.disabled = true;
    authSubmit.textContent = "ĐANG XỬ LÝ...";
    authMessage.textContent = "";

    try {
        if (isRegisterMode) {
            if (username.length < 3) {
                throw new Error("Tên người dùng cần ít nhất 3 ký tự.");
            }

            const { data, error } = await supabaseClient.auth.signUp({
                email,
                password,
                options: {
                    data: { username }
                }
            });

            if (error) throw error;

            authMessage.style.color = "#60a5fa";
            authMessage.textContent = !data.session
                ? "Đăng ký thành công! Hãy kiểm tra email để xác nhận tài khoản."
                : "Đăng ký thành công! Bạn có thể sử dụng tài khoản.";

        } else {
            const { data, error } =
                await supabaseClient.auth.signInWithPassword({
                    email,
                    password
                });

            if (error) throw error;

            await loadProfile(data.user);

            authForm.reset();
        }

    } catch (error) {
        authMessage.style.color = "#f87171";
        authMessage.textContent = error.message;

    } finally {
        authSubmit.disabled = false;
        authSubmit.textContent = isRegisterMode
            ? "ĐĂNG KÝ"
            : "ĐĂNG NHẬP";
    }
});

// =====================================
// KIỂM TRA PHIÊN ĐĂNG NHẬP KHI MỞ WEB
// =====================================

async function checkSession() {
    mainMenu.style.display = "none";
    pageContent.style.display = "none";
    adminMenuBtn.style.display = "none";

    const { data, error } = await supabaseClient.auth.getSession();

    if (error || !data.session) return;

    try {
        await loadProfile(data.session.user);
    } catch (error) {
        console.error("Không tải được profile:", error.message);
    }
}

checkSession();

// =====================================
// ĐĂNG XUẤT
// =====================================

async function logout() {
    const { error } = await supabaseClient.auth.signOut();

    if (error) {
        alert(error.message);
        return;
    }

    location.reload();
}

window.logout = logout;
