import { RolSolicitudTemaEnum } from "@/features/comite/dtos/RolSolicitudTemaDto";
import ListaSolicitudesPage from "@/features/comite/views/lista-solicitudes";

const Page: React.FC = () => {
  return (
    <ListaSolicitudesPage rolename={RolSolicitudTemaEnum.COORDINADOR}/>
  );
};

export default Page;