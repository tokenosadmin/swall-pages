import Loading from "components/loading";
import { withFacebookCallback } from "lib/zklogin/client";

export default withFacebookCallback(({ status }) => {
  switch (status) {
    case "loggingIn":
      return <Loading text="Logging in..." />;
    case "error":
      return <Loading text="Something went wrong" />;
    default:
      return <Loading text="Facebook callback" />;
  }
});
