import { useDebouncedValue } from "@tanstack/react-pacer";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { Button, InputGroup, Modal, Spinner, Surface } from "@heroui/react";
import { Barcode, Search, Utensils, X } from "lucide-react";
import { useState } from "react";
import FoodCard from "#/components/food-card.tsx";
import { api } from "#/api";
import { getAll, zPaginatedResponse } from "cact-shared/pagination.js";
import { zFood, type Food } from "cact-shared/zFood.js";
import BarcodeModal from "#/routes/foods/-barcode/-barcode-modal";


export default function FoodSelector({ onSelected }: {
    onSelected?: (food: Food) => void
}) {

    const [open, setOpen] = useState(false);
    const [barcode, setBarcode] = useState<string>('');
    const [search, searchDebouncer] = useDebouncedValue('', { wait: 500 });
    const { data: foods } = useQuery({
        placeholderData: keepPreviousData,
        queryKey: ['meals', search, barcode],
        queryFn: async () => await api.foods.$get({ query: { search, barcode, ...getAll() } })
            .then(x => x.json())
            .then(x => zPaginatedResponse(zFood).parse(x))
    });
    const onClick = (food: Food) => {
        setOpen(false);
        onSelected && onSelected(food);
    }

    return (
        <Modal isOpen={open} onOpenChange={setOpen}>
            <Button className='grow'>
                <Utensils />
                Добавить блюдо
            </Button>
            <Modal.Backdrop>
                <Modal.Container>
                    <Modal.Dialog>
                        <Modal.CloseTrigger />
                        <Modal.Header>
                            <Modal.Icon><Utensils /></Modal.Icon>
                            <Modal.Heading />
                        </Modal.Header>
                        <Modal.Body className='flex flex-col gap-4 p-2'>
                            <InputGroup>
                                <InputGroup.Input
                                    placeholder='Поиск...'
                                    onChange={e => searchDebouncer.maybeExecute(e.target.value)}
                                />
                                <InputGroup.Suffix className="gap-1">
                                    <BarcodeModal onRead={(x) => setBarcode(x)} />
                                    <Button size='sm' onClick={() => searchDebouncer.flush()}>
                                        <Search />
                                    </Button>
                                </InputGroup.Suffix>
                            </InputGroup>
                            {barcode && barcode.length > 0 && (
                                <Surface className='flex flex-row gap-1 rounded-full ps-2 items-center'>
                                    <Barcode />
                                    {barcode}
                                    <Button variant='ghost' isIconOnly onClick={() => setBarcode('')}>
                                        <X />
                                    </Button>
                                </Surface>
                            )}
                            <div className='grid grid-cols-2 md:grid-cols-3 gap-2 max-h-120 overflow-y-auto p-2'>
                                {foods ? foods.data.map(food => (
                                    <a onClick={() => onClick(food)}>
                                        <FoodCard food={food} />
                                    </a>
                                )) : <Spinner />}
                            </div>
                        </Modal.Body>
                    </Modal.Dialog>
                </Modal.Container>
            </Modal.Backdrop>
        </Modal>
    )
}