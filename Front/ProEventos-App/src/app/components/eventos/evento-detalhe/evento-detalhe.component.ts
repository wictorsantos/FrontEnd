import { Component, OnInit, TemplateRef } from '@angular/core';
import {
  AbstractControl,
  FormArray,
  FormBuilder,
  FormControl,
  FormGroup,
  Validators,
} from '@angular/forms';
import {
  BsLocaleService,
  BsDaterangepickerDirective,
  BsDatepickerDirective,
} from 'ngx-bootstrap/datepicker';
import { ActivatedRoute, Router } from '@angular/router';
import { EventoService } from '@app/services/evento.service';
import { Evento } from '@app/models/Evento';
import { ToastrService } from 'ngx-toastr';
import { NgxSpinnerService } from 'ngx-spinner';
import { Lote } from '@app/models/Lote';
import { LoteService } from '@app/services/lote.service';
import { BsModalRef, BsModalService } from 'ngx-bootstrap/modal';
import { Template } from '@angular/compiler/src/render3/r3_ast';

@Component({
  selector: 'app-evento-detalhe',
  templateUrl: './evento-detalhe.component.html',
  styleUrls: ['./evento-detalhe.component.scss'],
})
export class EventoDetalheComponent implements OnInit {
  form!: FormGroup;
  evento = {} as Evento;
  estadoSalvar = 'post';
  eventoAtualizado = {} as Evento;
  estadoSalvarEvento = 'post';
  eventoId: number = 0;
  modalRef!: BsModalRef;
  loteAtual = { id: 0, nome: '', indice: 0 };

  get modoEditar(): boolean {
    return this.estadoSalvar === 'put';
  }

  get lotes(): FormArray {
    return this.form.get('lotes') as FormArray;
  }
  get f(): any {
    return this.form.controls;
  }

  get bsConfig(): any {
    return {
      isAnimated: true,
      adaptivePosition: true,
      dateInputFormat: 'DD/MM/YYYY HH:mm a',
      containerClass: 'theme-default',
      showWeekNumbers: false,
    };
  }
  get bsConfigLote(): any {
    return {
      isAnimated: true,
      adaptivePosition: true,
      dateInputFormat: 'DD/MM/YYYY',
      containerClass: 'theme-default',
      showWeekNumbers: false,
    };


  }
  constructor(
    private fb: FormBuilder,
    private localeService: BsLocaleService,
    private activatedRouter: ActivatedRoute,
    private eventoService: EventoService,
    private toastr: ToastrService,
    private spinner: NgxSpinnerService,
    private router: Router,
    private loteService: LoteService,
    private modalService: BsModalService
  ) {
    this.localeService.use('pt-br');
  }

  ngOnInit(): void {
    this.validation();
    this.carregarEvento();
  }

  public carregarEvento(): void {
    const id = this.activatedRouter.snapshot.paramMap.get('id');
    if (id !== null) {
      this.eventoId = +id;

      if (this.eventoId !== 0) {
        this.spinner.show();

        this.estadoSalvar = 'put';
        this.eventoService.getEventoById(this.eventoId).subscribe(
          (evento: Evento) => {
            this.evento = { ...evento };
            this.form.patchValue(evento);
            // this.evento.lotes.forEach(lote => { 
            //   this.lotes.push(this.criarLote(lote));
            // });
            this.carregarLotes();
          },
          (error: any) => {
            this.spinner.hide();
            console.error(error);
            this.toastr.error('Erro ao tentar carregar evento.', 'Erro!');
          },
        ).add(() => this.spinner.hide());
      }
    }
  }

  public carregarLotes(): void {
    this.loteService.getLotesByEventoId(this.eventoId).subscribe(
      (lotesRetorno: Lote[]) => {
        lotesRetorno.forEach((lote) => {
          this.lotes.push(this.criarLote(lote));
        });
      },
      (error: any) => {
        this.toastr.error('Erro ao tentar carregar lotes.', 'Erro!');
        console.error(error);
      }
    ).add(() => this.spinner.hide());
  }

  public validation(): void {
    this.form = this.fb.group({
      tema: [
        '',
        [
          Validators.required,
          Validators.minLength(3),
          Validators.maxLength(50),
        ],
      ],
      local: ['', Validators.required],
      dataEvento: ['', Validators.required],
      qtdPessoas: ['', [Validators.required, Validators.max(120000)]],
      telefone: ['', Validators.required],
      email: ['', [Validators.required, Validators.email]],
      imagemUrl: ['', Validators.required],
      lotes: this.fb.array([]),
    });
  }

  public adicionarLote(): void {
    this.lotes.push(this.criarLote({ id: 0 } as Lote));
  }
  public criarLote(lote: Lote): FormGroup {
    return this.fb.group({
      id: [lote.id],
      nome: [lote.nome, [Validators.required]],
      quantidade: [lote.quantidade, [Validators.required]],
      preco: [lote.preco, [Validators.required]],
      dataInicio: [lote.dataInicio, [Validators.required]],
      dataFim: [lote.dataFim, [Validators.required]],
    });
  }

  public retornaTituloLote(nome: string): string {
    return nome == null || nome === '' ? nome = 'Nome Lote' : nome
  }

  public resetForm(): void {
    this.form.reset();
  }

  cssValidator(campoForm: FormControl | AbstractControl): any {
    return { 'is-invalid': campoForm.errors && campoForm.touched };
  }

  public salvarEvento(): void {
    this.spinner.show();
    if (this.form.valid) {
      this.evento =
        this.estadoSalvar === 'post'
          ? { ...this.form.value }
          : { id: this.evento.id, ...this.form.value };

      (this.estadoSalvar === 'post'
        ? this.eventoService.post(this.evento)
        : this.eventoService.put(this.evento)
      )
        .subscribe(
          (eventoRetorno: Evento) => {
            this.toastr.success('Evento salvo com sucesso!', 'Sucesso!');
            this.router.navigate([`eventos/detalhe/${eventoRetorno.id}`]);
            // this.estadoSalvar = 'put';
          },
          (error: any) => {
            console.error(error);
            this.toastr.error('Erro ao salvar evento.', 'Erro!');
          }
        )
        .add(() => this.spinner.hide());
    }
  }

  public salvarLotes(): void {
    this.loteService.saveLote(this.eventoId, this.form.value.lotes)
      .subscribe(
        () => {
          this.toastr.success('Lotes salvos com sucesso!', 'Sucesso!');
          this.lotes.reset();
        },
        (error: any) => {
          this.toastr.error('Erro ao salvar lotes.', 'Erro!');
          console.error(error);
        }).add(() => this.spinner.hide());
  }
  public removerLote(template: TemplateRef<any>, indice: number): void {
    const loteIdControl = this.lotes.get(indice + '.id');
    const loteNomeControl = this.lotes.get(indice + '.nome');
    if (loteIdControl && loteNomeControl) {
      this.loteAtual.id = loteIdControl.value;
      this.loteAtual.nome = loteNomeControl.value;
    }
    this.loteAtual.indice = indice;

    this.modalRef = this.modalService.show(template, { class: 'modal-sm' });
  }
  confirmDeleteLote() {
    this.modalRef.hide();
    this.spinner.show();

    this.loteService.deleteLote(this.evento.id, this.loteAtual.id).subscribe(
      () => {
        this.toastr.success('Lote Deletado com Sucesso', 'Sucesso');
        this.lotes.removeAt(this.loteAtual.indice);
      },
      (error: any) => {
        this.toastr.error('Erro ao deletar lote', 'Erro');
        console.error(error);
      }
    ).add(() => (this.spinner.hide()));

  }
  declineDeleteLote() {

  }
}