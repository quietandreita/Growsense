import { colores } from '../../theme/colores';
import Icono, { NombreIcono } from './icono';

interface Props {
  tipo: string; // por ejemplo RIEGO o FERTILIZACION
  tamano?: number;
  color?: string;
}

// cada tipo de cuidado tiene su propio ícono
function iconoDelTipo(tipo: string): NombreIcono {
  if (tipo === 'RIEGO') return 'water-outline';
  if (tipo === 'FERTILIZACION') return 'flask-outline';
  return 'ellipsis-horizontal-circle-outline';
}

export default function IconoTipoCuidado({ tipo, tamano = 22, color = colores.verde }: Props) {
  return <Icono nombre={iconoDelTipo(tipo)} tamano={tamano} color={color} />;
}
