import { useEffect } from "react";
import { useAppDispatch } from "../app/hooks";
import { fetchMe, refreshSession } from "../features/auth/authSlice";

type AppBootstrapProps = {
  children: React.ReactNode;
};

export function AppBootstrap({ children }: AppBootstrapProps) {
  const dispatch = useAppDispatch();

  useEffect(() => {
    const bootstrap = async () => {
      await dispatch(refreshSession());
      dispatch(fetchMe());
    };

    bootstrap();
  }, [dispatch]);

  return <>{children}</>;
}
