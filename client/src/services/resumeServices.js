import { fetchApi } from "@/lib/fetch";
import normalizeResumeFromApi from "@/utils/normalizers/normalizeResumeFromApi";

export const addFieldToApi = async (subsectionId, label) => {
   try {
      const data = await fetchApi(
         {
            endpoint: `/fields/${subsectionId}`,
            options: { method: 'POST', body: label === undefined ? undefined : JSON.stringify({ label }) }
         }
      )

      return data;
      // const normalizedResume = normalizeResumeFromApi(data);
      // return normalizedResume;

   } catch (error) {
      console.error(`Error adding field to subsection of ID ${subsectionId}: `, error);
      alert(
         error?.code && error?.message
            ? error.code + '\n' + error.message
            : `Error adding field to subsection of ID ${subsectionId}.`
      )
      return null;
   }
}

export const deleteFieldFromApi = async (fieldId) => {
   try {
      await fetchApi(
         {
            endpoint: `/fields/${fieldId}`,
            options: { method: 'DELETE' }
         }
      )

      return true;

   } catch (error) {
      console.error(`Error deleting field of ID ${fieldId}: `, error);
      alert(
         error?.code && error?.message
            ? `${error.code}\n${error.message}`
            : `Error deleting field of ID ${fieldId}.`
      );

      return false;
   }
}

export const addSubsectionToApi = async (sectionId) => {
   try {
      const data = await fetchApi(
         {
            endpoint: `/subsections/${sectionId}`,
            options: { method: 'POST' }
         }
      )

      return data;
      // const normalizedResume = normalizeResumeFromApi(data);
      // return normalizedResume;

   } catch (error) {
      console.error(`Error adding subsection to section of ID ${sectionId}: `, error);
      alert(
         error?.code && error?.message
            ? error.code + '\n' + error.message
            : `Error adding subsection to section of ID ${sectionId}.`
      )
      return null;
   }
}

export const deleteSubsectionFromApi = async (subsectionId) => {
   try {
      await fetchApi(
         {
            endpoint: `/subsections/${subsectionId}`,
            options: { method: 'DELETE' }
         }
      )

      return true;

   } catch (error) {
      console.error(`Error deleting subsection of ID ${subsectionId}: `, error);
      alert(
         error?.code && error?.message
            ? `${error.code}\n${error.message}`
            : `Error deleting subsection of ID ${subsectionId}.`
      );
      return false;
   }
}

export const getSectionTypesFromApi = async () => {
   try {
      const data = await fetchApi({
         endpoint: `/sections/types`,
         options: { method: 'GET' }
      })

      return data?.section_definitions ?? null;

   } catch (error) {
      console.error(`Error fetching section defaults: `, error)
      alert(
         error?.code && error?.message
            ? error.code + '\n' + error.message
            : `Error fetching section defaults.`
      )

      return null;
   }
}

export const addSectionToApi = async (resumeId, sectionType, containerId = null) => {
   try {
      const data = await fetchApi({
         endpoint: `/sections/${resumeId}`,
         options: {
            method: 'POST',
            body: JSON.stringify(
               {
                  type: sectionType,
                  container_id: containerId
               }
            )
         }
      })

      return data;

   } catch (error) {
      console.error(`Error adding ${sectionType} section to resume of ID ${resumeId}: `, error)
      alert(
         error?.code && error?.message
            ? error.code + '\n' + error.message
            : `Error adding ${sectionType} section to resume of ID ${resumeId}.`
      )

      return null;
   }
}

export const deleteSectionFromApi = async (sectionId) => {
   try {
      await fetchApi(
         {
            endpoint: `/sections/${sectionId}`,
            options: { method: 'DELETE' }
         }
      )

      return true;

   } catch (error) {
      console.error(`Error deleting section of ID ${sectionId}: `, error);
      alert(
         error?.code && error?.message
            ? `${error.code}\n${error.message}`
            : `Error deleting section of ID ${sectionId}.`
      );
      return false;
   }
}

// export const addContainerToApi = async (resumeId) => {
//    try {
//       const data = await fetchApi({
//          endpoint: `/containers/${resumeId}`,
//          options: { method: 'POST' }
//       })
//       const normalizedResume = normalizeResumeFromApi(data);
//       return normalizedResume;

//    } catch (error) {
//       console.error(`Error adding container to resume of ID ${resumeId}: `, error)
//       alert(
//          error?.code && error?.message
//             ? error.code + '\n' + error.message
//             : `Error adding container to resume of ID ${resumeId}.`
//       )

//       return null;
//    }
// }

export const addContainerToApi = async (resume, containerType = 'column') => {
   const resumeId = resume.id;
   try {
      const saved = await saveResumeToApi(resume);
      if (!saved) return null;

      const data = await fetchApi({
         endpoint: `/containers/${resumeId}`,
         options: {
            method: 'POST',
            body: JSON.stringify({ type: containerType })
         }
      });

      const normalizedResume = normalizeResumeFromApi(data);
      return normalizedResume;

   } catch (error) {
      console.error(`Error adding container to resume of ID ${resumeId}: `, error);
      alert(
         error?.code && error?.message
            ? error.code + '\n' + error.message
            : `Error adding container to resume of ID ${resumeId}.`
      );

      return null;
   }
}

export const deleteLastContainerFromApi = async (resumeId) => {
   try {
      const data = await fetchApi({
         endpoint: `/containers/${resumeId}`,
         options: { method: 'DELETE' }
      })

      const normalizedResume = normalizeResumeFromApi(data);
      return normalizedResume;

   } catch (error) {
      console.error(`Error deleting last container from resume of ID ${resumeId}: `, error)
      alert(
         error?.code && error?.message
            ? error.code + '\n' + error.message
            : `Error deleting last container from resume of ID ${resumeId}.`
      )

      return false;
   }
}

export const getResumesBySearchFromApi = async (query = "", sortBy, count = 10, offset = 0, resumeTypes = ["personal"]) => {
   const resumeTypeOptions = ["personal", "officialTemplate"]
   const sortByOptions = ["recent", "copyCount", "viewCount"];
   try {
      const searchParams = new URLSearchParams({ query, count, offset });
      resumeTypes.forEach(type => {
         if (resumeTypeOptions.includes(type)) {
            searchParams.append('resumeTypes', type);
         }
      });

      if (sortBy && !sortByOptions.includes(sortBy)) {
         console.error(`Invalid sortBy value: ${sortBy}. Ignoring it.`)
      } else if (sortBy && sortByOptions.includes(sortBy)) searchParams.set('sortBy', sortBy);

      const data = await fetchApi({
         endpoint: `/resumes/search?${searchParams.toString()}`
      });

      return data;

   } catch (error) {
      console.error(`Error searching resumes with term "${query}": `, error);
      alert(
         error?.code && error?.message
            ? `${error.code}\n${error.message}`
            : `Error searching resumes with term "${query}".`
      );

      return null;
   }
}

export const getOfficialResumeTemplatesFromApi = async (templateCount = 10, orderBy, offset = 0) => {
   const orderByOptions = ["copyCount", "viewCount", "recent"];
   try {
      const query = new URLSearchParams({ templateCount, offset });
      if (orderBy && !orderByOptions.includes(orderBy)) {
         console.error(`Invalid orderBy value: ${orderBy}. Ignoring it.`)
      } else if (orderBy && orderByOptions.includes(orderBy)) query.set('orderBy', orderBy);

      const data = await fetchApi({
         endpoint: `/resumes/templates/official?${query.toString()}`
      })

      return data;

   } catch (error) {
      console.error(`Error fetching official resume templates: `, error);
      alert(
         error?.code && error?.message
            ? `${error.code}\n${error.message}`
            : `Error fetching official resume templates.`
      );

      return null;
   }
}

export const getResumeFromApi = async (resumeId, normalized = true) => {
   try {
      const data = await fetchApi({
         endpoint: `/resumes/${resumeId}`
      })

      if (normalized) {
         const normalizedResume = normalizeResumeFromApi(data);
         return normalizedResume;
      }
      return data;

   } catch (error) {
      console.error(`Error fetching resume of ID ${resumeId}: `, error);
      alert(
         error?.code && error?.message
            ? error.code + '\n' + error.message
            : `Error fetching resume of ID ${resumeId}.`
      )

      return null;
   }
}

export const addResumeToApi = async (resumeData) => {
   console.log('ADD RESUME TO API RESUME DATA: ', resumeData)
   try {
      const data = await fetchApi({
         endpoint: '/resumes',
         options: {
            method: 'POST',
            body: JSON.stringify(resumeData)
         }
      })

      const normalizedResume = normalizeResumeFromApi(data);
      return normalizedResume;

   } catch (error) {
      console.error('Error creating resume: ', error);
      alert(
         error?.code && error?.message
            ? error.code + '\n' + error.message
            : 'Error creating new resume.'
      )

      return null;
   }
}

export const copyResumeToApi = async (resumeId) => {
   try {
      const data = await fetchApi({
         endpoint: `/resumes/${resumeId}/copy`,
         options: { method: 'POST' }
      })

      const normalizedResume = normalizeResumeFromApi(data);
      return normalizedResume;

   } catch (error) {
      console.error(`Error copying resume of ID ${resumeId}: `, error);
      alert(
         error?.code && error?.message
            ? error.code + '\n' + error.message
            : `Error copying resume of ID ${resumeId}.`
      )

      return null;
   }
}

export const saveResumeToApi = async (resume) => {
   try {
      const { manualProfileMatches: _manualProfileMatches, ...resumeData } = resume;
      console.log(`Resume of ID ${resume.id} being saved to api: `)
      await fetchApi({
         endpoint: `/resumes/${resume.id}`,
         options: {
            method: 'PUT',
            body: JSON.stringify(resumeData)
         }
      })

      console.log(`Resume of ID ${resume.id} saved successfully to API.`);
      return true;

   } catch (error) {
      console.error(`Error saving resume of ID ${resume.id}: `, error);
      alert(
         error?.code && error?.message
            ? error.code + '\n' + error.message
            : `Error saving resume of ID ${resume.id}.`
      )

      return false;
   }
}

export const deleteResumeFromApi = async (resumeId) => {
   try {
      await fetchApi({
         endpoint: `/resumes/${resumeId}`,
         options: { method: 'DELETE' }
      })
      return true;
   } catch (error) {
      console.error(`Error deleting resume of ID ${resumeId}: `, error);
      alert(
         error?.code && error?.message
            ? error.code + '\n' + error.message
            : `Error deleting resume of ID ${resumeId}.`
      )
      return false;
   }
}
