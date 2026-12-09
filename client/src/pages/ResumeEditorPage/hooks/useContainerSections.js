import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { addSection, addSubsection } from "@/store/resumeSlice";
import { getSectionTypesFromApi, addSectionToApi } from "@/services/resumeServices";

export default function useContainerSections(container) {
    const dispatch = useDispatch();
    const reduxSectionsById = useSelector(state => state.resume.present.sections.byId);
    const [isAdding, setIsAdding] = useState(false);
    const [sectionTypes, setSectionTypes] = useState([]);

    useEffect(() => {
        let cancelled = false;
        const getSectionTypes = async () => {
            const allSectionTypes = await getSectionTypesFromApi();
            if (!cancelled && allSectionTypes) {
                setSectionTypes(Object.values(allSectionTypes));
            }
        };
        getSectionTypes();
        return () => { cancelled = true; };
    }, []);

    const usedSectionTypes = new Set(
        Object.values(reduxSectionsById).map(section => section.type)
    );
    const availableSections = sectionTypes.filter(
        section => !usedSectionTypes.has(section.type)
    );
    const addSectionToContainer = async (sectionType) => {
        setIsAdding(true);
        const createdData = await addSectionToApi(container.resumeId, sectionType, container.id);
        if (createdData) {
            if (createdData.section) {
                dispatch(addSection({ sectionData: createdData.section }));
            } else if (createdData.subsection) {
                dispatch(addSubsection({ subsectionData: createdData.subsection }));
            }
        }
        setIsAdding(false);
    }

    return { availableSections, addSectionToContainer, isAdding };
}
