import { useContext } from "react";
import { AuthContext } from "@/providers/AuthContextProvider";
import { AuthUser } from "@/types/user";

export default function useAuth() {
  const [auth, setAuth] = useContext(AuthContext);

  const setAuthUser = (user: AuthUser) => {
    setAuth!({ 
      ...auth!,
      user: user, 
    });
  };

  const setAuthorized = () => {
    setAuth!({ 
      user: null, 
      isAuthorized: true, 
      validating: true,
    });
    window.location.assign('/');
  };

  const setUnauthorized = () => {
    localStorage.clear();
    setAuth!({ 
      user: null, 
      isAuthorized: false, 
      validating: true,
    });
    window.location.assign('/logout');
  };

  return {
    user: auth?.user,
    isAuthorized: auth?.isAuthorized,
    validating: auth?.validating,
    setAuthUser,
    setAuthorized,
    setUnauthorized,
  };
}
