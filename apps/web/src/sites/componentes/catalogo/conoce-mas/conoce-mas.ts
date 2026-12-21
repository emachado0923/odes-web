/**
 * Variantes del botón «Conoce más» de los triángulos de CTi, para elegir una
 * que reemplace la actual (contorno naranja con la flecha en un bloque). Cada
 * versión es un componente completo que lleva al tablero de matrícula en CTi,
 * con los colores del bloque: marino #163854 y naranja #d94c19. Las versiones
 * 1 a 5 cambian la forma; las 6 a 10 se centran en el movimiento. Son solo HTML
 * y CSS, salvo la 10, que lleva un script corto para desplegarse al entrar a la
 * pantalla. Todas tienen su versión para quien pide menos movimiento
 * (prefers-reduced-motion).
 */
import type { Grupo } from '..'
import css1 from './conoce-mas-1.css?raw'
import html1 from './conoce-mas-1.html?raw'
import css2 from './conoce-mas-2.css?raw'
import html2 from './conoce-mas-2.html?raw'
import css3 from './conoce-mas-3.css?raw'
import html3 from './conoce-mas-3.html?raw'
import css4 from './conoce-mas-4.css?raw'
import html4 from './conoce-mas-4.html?raw'
import css5 from './conoce-mas-5.css?raw'
import html5 from './conoce-mas-5.html?raw'
import css6 from './conoce-mas-6.css?raw'
import html6 from './conoce-mas-6.html?raw'
import css7 from './conoce-mas-7.css?raw'
import html7 from './conoce-mas-7.html?raw'
import css8 from './conoce-mas-8.css?raw'
import html8 from './conoce-mas-8.html?raw'
import css9 from './conoce-mas-9.css?raw'
import html9 from './conoce-mas-9.html?raw'
import css10 from './conoce-mas-10.css?raw'
import html10 from './conoce-mas-10.html?raw'
import js10 from './conoce-mas-10.js?raw'
import ejecutar10 from './conoce-mas-10.js?ejecutar'

export const CONOCE_MAS: Grupo = {
  id: 'conoce-mas',
  nombre: 'Botón «Conoce más»',
  descripcion:
    'Diez botones distintos al «Conoce más» de los triángulos de CTi (contorno naranja con la flecha en un bloque), para escoger uno. Del 1 al 5 cambia la forma; del 6 al 10, el movimiento. Todos llevan al tablero de matrícula en CTi y usan el marino y el naranja del bloque. Pasa el cursor por encima para ver cómo responde cada uno.',
  versiones: [
    {
      slug: 'conoce-mas-1',
      nombre: 'Versión 1: Pastilla con disco',
      descripcion: 'Pastilla marina con el texto en blanco y un disco naranja con la flecha. Al pasar el cursor el disco se estira hacia la derecha y la flecha avanza.',
      html: html1,
      css: css1,
    },
    {
      slug: 'conoce-mas-2',
      nombre: 'Versión 2: Esquina de la entidad',
      descripcion: 'Bloque naranja sólido con la esquina de la entidad (más redondeada abajo a la derecha, como las fichas de cifras), texto blanco en negrilla y una flecha cuya cola se alarga al pasar el cursor.',
      html: html2,
      css: css2,
    },
    {
      slug: 'conoce-mas-3',
      nombre: 'Versión 3: Subrayado editorial',
      descripcion: 'Sin caja: «Conoce más» grande en azul marino con un subrayado naranja grueso. Al pasar el cursor el subrayado sube y llena el texto, que queda en blanco sobre naranja.',
      html: html3,
      css: css3,
    },
    {
      slug: 'conoce-mas-4',
      nombre: 'Versión 4: Banderín',
      descripcion: 'El botón toma la forma de los triángulos: un banderín azul marino que termina en punta hacia la derecha. Al pasar el cursor el naranja lo cubre de izquierda a derecha.',
      html: html4,
      css: css4,
    },
    {
      slug: 'conoce-mas-5',
      nombre: 'Versión 5: Destino',
      descripcion: 'El botón dice a dónde lleva: el icono del tablero en un círculo azul, «Conoce más» y debajo «Tablero de matrícula en CTi», con una flecha en un círculo naranja que se llena al pasar el cursor.',
      html: html5,
      css: css5,
    },
    {
      slug: 'conoce-mas-6',
      nombre: 'Versión 6: Trazo',
      descripcion: 'Botón blanco con un filete gris azulado. Al pasar el cursor, un trazo naranja recorre el contorno hasta cerrarlo, el texto se vuelve marino y la flecha avanza. Al salir, el trazo se recoge más rápido.',
      html: html6,
      css: css6,
    },
    {
      slug: 'conoce-mas-7',
      nombre: 'Versión 7: Letras que ruedan',
      descripcion: 'Pastilla marina. Al pasar el cursor, cada letra de «Conoce más» rueda hacia arriba, una tras otra, y la reemplaza la misma letra en naranja claro; la flecha sale por la derecha y vuelve a entrar por la izquierda.',
      html: html7,
      css: css7,
    },
    {
      slug: 'conoce-mas-8',
      nombre: 'Versión 8: Triángulos en marcha',
      descripcion: 'Bloque marino con tres triangulitos naranjas, como los de la sección. Quietos se ven de menos a más; al pasar el cursor avanzan en cadena hacia la derecha, como una señal de seguir, mientras el cursor esté encima.',
      html: html8,
      css: css8,
    },
    {
      slug: 'conoce-mas-9',
      nombre: 'Versión 9: Destello',
      descripcion: 'Bloque naranja con letra grande. Al cargar la página, un destello de luz lo cruza dos veces para llamar la atención; después cruza cada vez que pasas el cursor, y la flecha sale por la derecha y vuelve a entrar.',
      html: html9,
      css: css9,
    },
    {
      slug: 'conoce-mas-10',
      nombre: 'Versión 10: Se despliega al llegar',
      descripcion: 'Llega cerrado, como un círculo naranja con la flecha, y cuando entra a la pantalla se despliega una sola vez en una pastilla marina; la flecha gira a su lugar y el texto aparece al final. Al pasar el cursor, la flecha da un salto hacia adelante. Lleva un script corto; sin él, o con movimiento reducido, el botón se ve abierto desde el principio.',
      html: html10,
      css: css10,
      js: js10,
      ejecutar: ejecutar10,
    },
  ],
}
