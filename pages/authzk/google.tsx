import Loading from "components/loading";
import { withGoogleCallback } from "lib/zklogin/client";

export default withGoogleCallback(({ status }) => {
  switch (status) {
    case "loggingIn":
      return <Loading text="Logging in..." />;
    case "error":
      return <Loading text="Something went wrong" />;
    default:
      return <Loading text="Google callback" />;
  }
});
