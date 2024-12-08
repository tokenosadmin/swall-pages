import Loading from "components/loading";
import { withTwitchCallback } from "lib/zklogin/client";

export default withTwitchCallback(({ status }) => {
  switch (status) {
    case "loggingIn":
      return <Loading text="Logging in..." />;
    case "error":
      return <Loading text="Something went wrong" />;
    default:
      return <Loading text="Twitch callback" />;
  }
});
