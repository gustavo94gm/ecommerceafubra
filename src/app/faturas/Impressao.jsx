import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
    AlertDialogTrigger,
} from "@/components/ui/alert-dialog"

export default function Impressao() {

    return (
        <>
            <AlertDialog>
                <AlertDialogTrigger>Imprimir Fatura no modelo financeiro</AlertDialogTrigger>
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle>Você realmente quer fazer a impressão para envio ao financeiro?</AlertDialogTitle>
                        <AlertDialogDescription>
                            Essa ação gera uma impressão com os dados da fatura para envio ao financeiro, você ainda pode cancelar isso mesmo depois de continuar. Gere isso somente se for preciso fazer o envio dos documentos que acompanham a fatura.
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <AlertDialogCancel>Cancelar</AlertDialogCancel>
                        <AlertDialogAction>Imprimir</AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
        </>
    )
}