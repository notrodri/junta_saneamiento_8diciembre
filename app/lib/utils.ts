
export const formatCurrency = (amount: number) => {
  return (amount).toLocaleString('es-PY', {
    style: 'currency',
    currency: 'PYG',
  });
};
/*
export const formatDateToLocal = (
  dateStr: string,
  locale: string = 'es-PY',
) => {
  const date = new Date(dateStr);
  const options: Intl.DateTimeFormatOptions = {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  };
  const formatter = new Intl.DateTimeFormat(locale, options);
  return formatter.format(date);
};*/

export const formatDateToLocal = (
  date: Date | string | null,
  locale: string = 'es-PY',
) => {
  if (!date) return '';
  
  // Si la fecha es un string, convertirla a objeto Date
  const dateObj = typeof date === 'string' ? new Date(date) : date;
  
  // Ajustar la zona horaria a Paraguay (UTC-4)
  const pyDate = new Date(dateObj.getTime() + (dateObj.getTimezoneOffset() * 60000));
  
  const options: Intl.DateTimeFormatOptions = {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  };

  return new Intl.DateTimeFormat(locale, options).format(pyDate);
};

export function numberToWordsGuarani(numero: number): string {
  const MAXIMO = 1999999999;

  // Arrays con los nombres de los números
  const UNIDADES = [
    '', 'un', 'dos', 'tres', 'cuatro', 'cinco', 'seis', 'siete', 'ocho', 'nueve',
    'diez', 'once', 'doce', 'trece', 'catorce', 'quince', 'dieciséis', 
    'diecisiete', 'dieciocho', 'diecinueve', 'veinte', 'veintiuno', 'veintidós',
    'veintitrés', 'veinticuatro', 'veinticinco', 'veintiséis', 'veintisiete',
    'veintiocho', 'veintinueve'
  ];
  
  const DECENAS = [
    '', 'diez', 'veinte', 'treinta', 'cuarenta', 'cincuenta', 
    'sesenta', 'setenta', 'ochenta', 'noventa', 'cien'
  ];
  
  const CENTENAS = [
    '', 'ciento', 'doscientos', 'trescientos', 'cuatrocientos', 
    'quinientos', 'seiscientos', 'setecientos', 'ochocientos', 'novecientos'
  ];

  function numeroRecursivo(num: number): string {
    if (num < 0 || num > MAXIMO) {
      return 'ERROR: El número excede los límites.';
    }

    if (num === 0) {
      return 'cero';
    }

    if (num >= 1 && num <= 29) {
      return UNIDADES[num];
    }

    if (num >= 30 && num <= 100) {
      const decena = Math.floor(num / 10);
      const resto = num % 10;
      return DECENAS[decena] + (resto !== 0 ? ' y ' + numeroRecursivo(resto) : '');
    }

    if (num >= 101 && num <= 999) {
      const centena = Math.floor(num / 100);
      const resto = num % 100;
      if (num === 100) return 'cien';
      return CENTENAS[centena] + (resto !== 0 ? ' ' + numeroRecursivo(resto) : '');
    }

    if (num >= 1000 && num <= 1999) {
      const resto = num % 1000;
      return 'mil' + (resto !== 0 ? ' ' + numeroRecursivo(resto) : '');
    }

    if (num >= 2000 && num <= 999999) {
      const miles = Math.floor(num / 1000);
      const resto = num % 1000;
      return numeroRecursivo(miles) + ' mil' + (resto !== 0 ? ' ' + numeroRecursivo(resto) : '');
    }

    if (num >= 1000000 && num <= 1999999) {
      const resto = num % 1000000;
      return 'un millón' + (resto !== 0 ? ' ' + numeroRecursivo(resto) : '');
    }

    if (num >= 2000000 && num <= 1999999999) {
      const millones = Math.floor(num / 1000000);
      const resto = num % 1000000;
      return numeroRecursivo(millones) + ' millones' + (resto !== 0 ? ' ' + numeroRecursivo(resto) : '');
    }

    return '';
  }

  // Validar el rango y convertir
  if (numero >= 0 && numero <= MAXIMO) {
    const entero = Math.floor(numero);
    let resultado = numeroRecursivo(entero);
    
    // Agregar la palabra "guaraníes" o "guaraní" según corresponda
    resultado += entero === 1 ? ' guaraní' : ' guaraníes';
    
    return resultado;
  } else {
    return 'ERROR: El número excede los límites.';
  }
}

