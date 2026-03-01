const mix = require('laravel-mix');

mix
    .setPublicPath('public')
    .js('resources/js/app.jsx', 'public/js').react()
    .postCss('resources/css/app.css', 'public/css', [
        require('tailwindcss'),
        require('autoprefixer'),
    ])
    .version();
