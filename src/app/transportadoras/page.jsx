import Sidebar from "@/components/Menu";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export const metadata = {
  title: "Transportadoras",
  description: "Visualize dados das transportadora cadastradas",
};

export default function Transportadoras() {
  return (
    <div>
      <Sidebar />
      <div className="py-32 px-10">
        <Card className="w-[350px]">
          <CardHeader>
            <CardTitle>Transportadora</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid w-full items-center gap-4">
              <div className="flex flex-col space-y-1.5">CNPJ: xx</div>
              <div className="flex flex-col space-y-1.5">dados</div>
              <div className="flex flex-col space-y-1.5">dados</div>
              <div className="flex flex-col space-y-1.5">dados</div>
            </div>
          </CardContent>
          <CardFooter className="flex justify-between"></CardFooter>
        </Card>
      </div>
    </div>
  );
}
