import { useState } from "react";
import { login, register } from "./Api";

export default function Login() {
    const [isLogin, setIsLogin] = useState(true);
    const [username, setUsername] = useState("");
    const [password, setPassword] = useState("");

    // 🔐 LOGIN
    const handleLogin = async () => {
        try {
            const res = await login({ username, password });

            console.log("LOGIN RES:", res.data);

            // ⚠️ tùy backend bạn trả gì
            const token = res.data.token || res.data;

            console.log("Here")
            localStorage.setItem("token", token);

        } catch (err) {
            console.log("Here1")
            alert("Sai tài khoản hoặc mật khẩu!");
        }
    };

    // 📝 REGISTER
    const handleRegister = async () => {
        try {
            const res = await register({ username, password });

            console.log("REGISTER RES:", res.data);

            alert("Đăng ký thành công!");
            setIsLogin(true);

        } catch (err) {
            console.error(err);
            alert("Đăng ký thất bại!");
        }
    };

    return (
        <div style={{ textAlign: "center", marginTop: 100 }}>
            <h2>{isLogin ? "🔐 Đăng nhập" : "📝 Đăng ký"}</h2>

            <input
                placeholder="Username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                style={{ display: "block", margin: "10px auto", padding: 8 }}
            />

            <input
                type="password"
                placeholder="Password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                style={{ display: "block", margin: "10px auto", padding: 8 }}
            />

            {isLogin ? (
                <button onClick={handleLogin}>
                    Đăng nhập
                </button>
            ) : (
                <button onClick={handleRegister}>
                    Đăng ký
                </button>
            )}

            <div style={{ marginTop: 10 }}>
                {isLogin ? (
                    <>
                        Chưa có tài khoản?{" "}
                        <button onClick={() => setIsLogin(false)}>
                            Đăng ký
                        </button>
                    </>
                ) : (
                    <>
                        Đã có tài khoản?{" "}
                        <button onClick={() => setIsLogin(true)}>
                            Đăng nhập
                        </button>
                    </>
                )}
            </div>
        </div>
    );
}