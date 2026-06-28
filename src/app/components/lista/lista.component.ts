import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { PreguntaService } from '../../services/pregunta.service';
import { Pregunta } from '../../models/pregunta.model';
import { FormularioComponent } from '../formulario/formulario.component';
import * as pdfMakeModule from 'pdfmake/build/pdfmake';
import * as pdfFontsModule from 'pdfmake/build/vfs_fonts';

const pdfMake: any = (pdfMakeModule as any).default ?? pdfMakeModule;
const pdfFonts: any = (pdfFontsModule as any).default ?? pdfFontsModule;
pdfMake.vfs = pdfFonts.pdfMake ? pdfFonts.pdfMake.vfs : pdfFonts.vfs;

@Component({
  selector: 'app-lista',
  imports: [CommonModule, FormularioComponent],
  templateUrl: './lista.component.html',
  styleUrl: './lista.component.css'
})
export class ListaComponent implements OnInit {
  preguntas: Pregunta[] = [];
  formularioVisible = false;
  seleccionada: Pregunta | null = null;

  constructor(private service: PreguntaService) {}

  ngOnInit() { this.cargar(); }

  cargar() { this.preguntas = this.service.getAll(); }

  mostrarFormulario() {
    this.seleccionada = null;
    this.formularioVisible = true;
  }

  editar(p: Pregunta) {
    this.seleccionada = p;
    this.formularioVisible = true;
  }

  cerrarFormulario() {
    this.formularioVisible = false;
    this.seleccionada = null;
  }

  onGuardar(datos: Omit<Pregunta, 'id'>) {
    if (this.seleccionada) {
      this.service.update(this.seleccionada.id, datos);
    } else {
      this.service.add(datos);
    }
    this.cerrarFormulario();
    this.cargar();
  }

  eliminar(id: number) {
    if (confirm('¿Eliminar esta pregunta?')) {
      this.service.delete(id);
      this.cargar();
    }
  }

  exportarPDF() {
    const body = [
      ['ID', 'Enunciado', 'Orden', 'Peso', 'Descripción'],
      ...this.preguntas.map(p => [
        p.id.toString(),
        p.enunciado,
        p.orden.toString(),
        `${p.peso}%`,
        p.descripcion || '—'
      ])
    ];

    const docDefinition = {
      content: [
        { text: 'Reporte de Preguntas', style: 'header' },
        { text: `Total: ${this.preguntas.length} pregunta(s)`, style: 'subheader' },
        {
          table: {
            headerRows: 1,
            widths: ['auto', '*', 'auto', 'auto', '*'],
            body
          }
        }
      ],
      styles: {
        header: { fontSize: 18, bold: true, margin: [0, 0, 0, 8] },
        subheader: { fontSize: 11, margin: [0, 0, 0, 12] }
      }
    };

    pdfMake.createPdf(docDefinition).open();
  }
}
