import { router } from "expo-router";

const goBack = () => {
  if (router.canGoBack()) {
    router.back();
  }
};

export { goBack };
