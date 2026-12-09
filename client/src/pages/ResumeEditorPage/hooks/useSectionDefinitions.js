import { useEffect, useState } from "react";
import { getSectionTypesFromApi } from "@/services/resumeServices";

export default function useSectionDefinitions() {
    const [definitions, setDefinitions] = useState(null);

    useEffect(() => {
        let cancelled = false;
        getSectionTypesFromApi().then(result => {
            if (!cancelled) setDefinitions(result);
        });
        return () => { cancelled = true; };
    }, []);

    return definitions;
}
