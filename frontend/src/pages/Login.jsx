import { signInWithPopup } from "firebase/auth";
import { auth, provider } from "../firebase";
import { useNavigate } from "react-router-dom";

export default function Login() {
  const navigate = useNavigate();

  const login = async () => {
    try {
      const result = await signInWithPopup(auth, provider);

      console.log(result.user);

      alert(`Welcome ${result.user.displayName}!`);

      navigate("/dashboard");
    } catch (error) {
      console.error(error);
      alert(error.message);
    }
  };

  return (
    <div
      style={{
        height: "100vh",
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        background: "#0f172a",
      }}
    >
      <button
        onClick={login}
        style={{
          padding: "15px 30px",
          fontSize: "18px",
          borderRadius: "10px",
          cursor: "pointer",
        }}
      >
        Continue with Google
      </button>
    </div>
  );
}