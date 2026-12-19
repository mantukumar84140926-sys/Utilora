import type { Metadata } from "next";
import UtiloraApp from "../components/UtiloraApp";

export const metadata: Metadata = {
  alternates: { canonical: "/" },
};

export default function Home(){
  return <UtiloraApp />;
}
