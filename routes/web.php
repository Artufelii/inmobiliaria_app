<?php

use Illuminate\Support\Facades\Route;

/*
|--------------------------------------------------------------------------
| Páginas de la aplicación React
|--------------------------------------------------------------------------
|
| Laravel entrega el mismo archivo HTML y React se encarga de mostrar la
| página correcta según la URL.
|
*/

Route::get('/', fn () => view('app'));

Route::get('/propiedades/{property}', fn () => view('app'));

Route::get('/admin', fn () => view('app'));

Route::get('/admin/{any}', fn () => view('app'))->where('any', '.*');
