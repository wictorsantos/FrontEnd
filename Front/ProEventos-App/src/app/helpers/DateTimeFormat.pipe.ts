import { DatePipe } from '@angular/common';
import { Pipe, PipeTransform } from '@angular/core';
import { Constants } from '../util/constants';

@Pipe({
  name: 'DateFormatPipe',
})
export class DateTimeFormatPipe extends DatePipe implements PipeTransform {
  transform(value: any, args?: any): any {
    if (!value) {
      return ''; // Retorna vazio se o valor for nulo ou indefinido
    }

    // Verifica se o valor é uma string no formato "dd/MM/yyyy HH:mm:ss"
    if (typeof value === 'string' && value.includes('/')) {
      const parts = value.split(' ');
      const dateParts = parts[0].split('/');
      const timeParts = parts[1].split(':');

      const day = +dateParts[0];
      const month = +dateParts[1] - 1; // Meses em JavaScript são base 0
      const year = +dateParts[2];
      const hours = +timeParts[0];
      const minutes = +timeParts[1];
      const seconds = +timeParts[2];

      value = new Date(year, month, day, hours, minutes, seconds);
    }

    // Usa o transform do DatePipe para aplicar o formato
    return super.transform(value, Constants.DATE_TIME_FMT);
  }
}
