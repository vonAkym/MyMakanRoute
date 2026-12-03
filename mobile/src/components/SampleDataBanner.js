// "Sample data" notice, like SampleDataBanner.jsx on the web.

import { Note } from "./ui";

export default function SampleDataBanner({ children }) {
  return (
    <Note icon="info">
      {children || "Sample data: ratings for sample places are invented for testing and are not real reviews."}
    </Note>
  );
}
