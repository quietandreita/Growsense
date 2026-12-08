import { Ionicons } from '@expo/vector-icons';
import { ComponentProps } from 'react';
import { colores } from '../../theme/colores';

// nombre de un ícono de la librería Ionicons
export type NombreIcono = ComponentProps<typeof Ionicons>['name'];

interface Props {
  nombre: NombreIcono;
  tamano?: number;
  color?: string;
}

// muestra un ícono, es la única pieza que usa la librería de íconos
export default function Icono({ nombre, tamano = 22, color = colores.verde }: Props) {
  return <Ionicons name={nombre} size={tamano} color={color} />;
}
