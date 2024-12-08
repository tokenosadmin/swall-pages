import Loading from "components/loading";
import { withAppleCallback } from "lib/zklogin/client";

export default withAppleCallback(({ status }) => {
  switch (status) {
    case "loggingIn":
      return <Loading text="Logging in..." />;
    case "error":
      return <Loading text="Something went wrong" />;
    default:
      return <Loading text="Apple callback" />;
  }
});
