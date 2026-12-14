// Validación de los datos de una propiedad: la usan el alta de solicitudes y la edición de inmuebles.
import type { DatosPropiedad, TipoInmueble, TipoOperacion } from '#lib/types.ts';
import { esDepartamento, type Departamento } from '#lib/uruguay.ts';

// Límites que entran en las columnas numeric de la base
const PRECIO_MAXIMO = 999_999_999;
const AREA_MAXIMA = 999_999;

export function leerPropiedad(formulario: FormData) {
	const texto = (campo: string) => String(formulario.get(campo) ?? '').trim();

	// Valores tal como llegaron, para devolverlos al formulario si hay errores
	return {
		tipo: texto('tipo'),
		direccion: texto('direccion'),
		departamento: texto('departamento'),
		ciudad: texto('ciudad'),
		precio: texto('precio'),
		operacion: texto('operacion'),
		dormitorios: texto('dormitorios'),
		banos: texto('banos'),
		areaM2: texto('areaM2'),
		tieneGaraje: formulario.get('tieneGaraje') === 'on',
		garajeAutos: texto('garajeAutos'),
		caracteristicas: texto('caracteristicas'),
		descripcion: texto('descripcion')
	};
}

export type ValoresPropiedad = ReturnType<typeof leerPropiedad>;
export type ErroresPropiedad = Partial<Record<keyof ValoresPropiedad, string>>;

/** `datos` solo sirve si `errores` está vacío. */
export function validarPropiedad(valores: ValoresPropiedad) {
	const errores: ErroresPropiedad = {};

	if (valores.tipo !== 'casa' && valores.tipo !== 'apartamento' && valores.tipo !== 'terreno')
		errores.tipo = 'Elige si es casa, apartamento o terreno.';
	// Un terreno no tiene dormitorios, baños ni garaje: esos campos no se validan
	const esTerreno = valores.tipo === 'terreno';

	if (valores.direccion.length < 5) errores.direccion = 'Ingresa la dirección completa.';
	if (!esDepartamento(valores.departamento)) errores.departamento = 'Elige el departamento.';
	if (valores.ciudad.length < 2) errores.ciudad = 'Ingresa la ciudad o localidad.';
	if (valores.operacion !== 'venta' && valores.operacion !== 'alquiler')
		errores.operacion = 'Elige venta o alquiler.';

	const precio = Number(valores.precio);
	if (!valores.precio || !Number.isFinite(precio) || precio < 1 || precio > PRECIO_MAXIMO)
		errores.precio = 'El precio debe ser un número entre 1 y mil millones.';

	const dormitorios = esTerreno ? 0 : Number(valores.dormitorios);
	if (
		!esTerreno &&
		(!valores.dormitorios || !Number.isInteger(dormitorios) || dormitorios < 0 || dormitorios > 20)
	)
		errores.dormitorios = 'Indica entre 0 y 20 dormitorios.';

	const banos = esTerreno ? 0 : Number(valores.banos);
	if (!esTerreno && (!Number.isInteger(banos) || banos < 1 || banos > 20))
		errores.banos = 'Indica entre 1 y 20 baños.';

	const areaM2 = Number(valores.areaM2);
	if (!Number.isFinite(areaM2) || areaM2 < 10 || areaM2 > AREA_MAXIMA)
		errores.areaM2 = 'La superficie va de 10 a 999.999 m².';

	// El número de autos solo se valida si se marcó que tiene garaje
	const conGaraje = valores.tieneGaraje && !esTerreno;
	const garajeAutos = conGaraje ? Number(valores.garajeAutos) : 0;
	if (conGaraje && (!Number.isInteger(garajeAutos) || garajeAutos < 1 || garajeAutos > 10))
		errores.garajeAutos = 'Indica para cuántos autos es el garaje (de 1 a 10).';

	if (valores.descripcion.length < 20)
		errores.descripcion = 'La descripción debe tener al menos 20 caracteres.';

	const datos: DatosPropiedad = {
		tipo: valores.tipo as TipoInmueble,
		direccion: valores.direccion,
		ciudad: valores.ciudad,
		departamento: valores.departamento as Departamento,
		precio,
		operacion: valores.operacion as TipoOperacion,
		dormitorios,
		banos,
		areaM2,
		garajeAutos,
		caracteristicas: valores.caracteristicas
			.split(',')
			.map((c) => c.trim())
			.filter(Boolean),
		descripcion: valores.descripcion
	};

	return { errores, datos };
}
