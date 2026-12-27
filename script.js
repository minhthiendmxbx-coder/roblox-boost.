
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

// =====================================
// MỞ GIAO DIỆN ĐĂNG NHẬP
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
// CHUYỂN ĐĂNG NHẬP / ĐĂNG KÝ
// =====================================

function setAuthMode(register) {
    isRegisterMode = register;
    authMessage.textContent = "";

    authTitle.textContent = register ? "TẠO TÀI KHOẢN" : "ĐĂNG NHẬP";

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
// XỬ LÝ ĐĂNG KÝ / ĐĂNG NHẬP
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

            if (!data.session) {
                authMessage.style.color = "#60a5fa";
                authMessage.textContent =
                    "Đăng ký thành công! Hãy kiểm tra email để xác nhận tài khoản.";
            } else {
                authMessage.style.color = "#4ade80";
                authMessage.textContent = "Đăng ký thành công!";
            }

        } else {
            const { data, error } =
                await supabaseClient.auth.signInWithPassword({
                    email,
                    password
                });

            if (error) throw error;

            const { data: profile, error: profileError } =
                await supabaseClient
                    .from("profiles")
                    .select("username, role")
                    .eq("id", data.user.id)
                    .single();

            if (profileError) throw profileError;

            authMessage.style.color = "#4ade80";
            authMessage.textContent =
                "Xin chào " + (profile.username || email) +
                "! Quyền: " + profile.role;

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
// ĐĂNG XUẤT
// =====================================

async function logout() {
    const { error } = await supabaseClient.auth.signOut();

    if (error) {
        alert(error.message);
        return;
    }

    alert("Đã đăng xuất!");
    location.reload();
}
