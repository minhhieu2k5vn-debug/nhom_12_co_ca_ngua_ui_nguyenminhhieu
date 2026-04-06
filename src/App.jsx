import { useState } from "react";
import OfflineGame from "./OfflineGame";
import GameOnline from "./GameOnline";
import Login from "./Login";

export default function App() {
    const [screen, setScreen] = useState("menu");

    if (screen === "game") return <OfflineGame />;
    if (screen === "online") return <GameOnline />;
    if (screen === "login") return <Login />;

    return (
        <div style={styles.container}>
            <h1 style={styles.title}>OTHELLO</h1>

            <div style={styles.menu}>
                <button onClick={() => setScreen("game")}>BẮT ĐẦU</button>
                <button
                    onClick={() => {
                        const token = localStorage.getItem("token");

                        if (!token) {
                            setScreen("login"); // 👉 chuyển sang màn login
                        } else {
                            setScreen("online"); // 👉 vào game luôn
                        }
                    }}
                >
                    CHƠI ONLINE
                </button>                <button onClick={() => alert("Xem luật bên trái/phải 😄")}>
                    HƯỚNG DẪN
                </button>
                <button onClick={() => window.close()}>KẾT THÚC</button>
            </div>

            <div style={styles.rules}>
                <p><b>Luật:</b></p>
                <p>- Phải kẹp quân đối phương để đi</p>
                <p>- Lật quân khi kẹp</p>
                <p>- Không có nước → bỏ lượt</p>
                <p>- Hết bàn → ai nhiều quân thắng</p>
            </div>
        </div>
    );
}

const styles = {
    container: { textAlign: "center" },
    title: { fontSize: 50 },
    menu: { display: "flex", flexDirection: "column", gap: 10 },
    rules: { marginTop: 20 }
};