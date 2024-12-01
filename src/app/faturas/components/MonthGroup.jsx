import { Dialog, DialogTrigger } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { FaturaCard } from "./FaturaCard";
import { FaturaDetails } from "./FaturaDetails";

export function MonthGroup({ 
  monthYear, 
  faturas, 
  selectedFatura,
  cteDetails,
  handleFaturaClick,
  formatValue,
  calculateDifference,
  getColorClass 
}) {
  return (
    <div className="space-y-4">
      <h2 className="text-xl font-bold capitalize">{monthYear}</h2>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {faturas.map((fatura) => (
          <Dialog key={fatura.id}>
            <DialogTrigger asChild>
              <div onClick={() => handleFaturaClick(fatura)} className="cursor-pointer">
                <FaturaCard fatura={fatura} formatValue={formatValue} />
              </div>
            </DialogTrigger>
            
            {selectedFatura && selectedFatura.id === fatura.id && (
              <FaturaDetails
                fatura={fatura}
                cteDetails={cteDetails}
                formatValue={formatValue}
                calculateDifference={calculateDifference}
                getColorClass={getColorClass}
              />
            )}
          </Dialog>
        ))}
      </div>
    </div>
  );
} 