<?php

/**
 * @package     KnownByOne.Module
 * @subpackage  mod_thefacereport_style_finder
 *
 * @copyright   (C) 2026 Known by One, LLC <https://thefacereport.com/>
 * @license     GNU General Public License version 2 or later; see LICENSE.txt
 */

defined('_JEXEC') or die;

use Joomla\CMS\Factory;
use Joomla\CMS\Language\Text;

if (empty($catalog) || empty($catalog['styles'])) {
    return;
}

$app = class_exists(Factory::class) ? Factory::getApplication() : null;
if ($app !== null && method_exists($app, 'getDocument')) {
    $wa = $app->getDocument()->getWebAssetManager();
    $wa->registerAndUseStyle(
        'mod_thefacereport_style_finder',
        'media/mod_thefacereport_style_finder/css/style-finder.css',
        [],
        ['version' => '1.0.0']
    );
    $wa->registerAndUseScript(
        'mod_thefacereport_style_finder',
        'media/mod_thefacereport_style_finder/js/style-finder.js',
        [],
        ['defer' => true, 'version' => '1.0.0']
    );
}

$esc = static function (string $value): string {
    return htmlspecialchars($value, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8');
};

$themeClass   = ($theme ?? 'light') === 'dark' ? 'tfrsf-joomla--dark' : 'tfrsf-joomla--light';
$modeAttr     = ($defaultMode ?? 'quiz') === 'browse' ? 'browse' : 'quiz';
$shapeAttr    = (string) ($defaultShape ?? 'oval');
$moduleId     = 'tfrsf-joomla-' . (int) ($module->id ?? 0);
$headingText  = (string) ($widgetTitle ?? 'Face Shape Style Finder');
$showHeading  = !isset($showTitle) || (bool) $showTitle;
$fallback     = is_array($defaultGuide ?? null) ? $defaultGuide : ($catalog['styles']['oval'] ?? reset($catalog['styles']));

$lblIntro = class_exists(Text::class)
    ? Text::_('MOD_THEFACEREPORT_STYLE_FINDER_INTRO')
    : 'Answer four proportion questions or pick a face shape for eyewear, hairstyle, and beard guidance.';

$catalogJson = json_encode(
    $catalog,
    JSON_HEX_TAG | JSON_HEX_AMP | JSON_HEX_APOS | JSON_HEX_QUOT | JSON_UNESCAPED_UNICODE
);
if (!is_string($catalogJson)) {
    $catalogJson = '{}';
}
?>
<div
    id="<?php echo $esc($moduleId); ?>"
    class="tfrsf-joomla <?php echo $esc($themeClass); ?>"
    data-tfrsf-widget="1"
    data-default-mode="<?php echo $esc($modeAttr); ?>"
    data-default-shape="<?php echo $esc($shapeAttr); ?>"
>
    <div class="tfrsf-joomla__surface">
        <?php if ($showHeading) : ?>
            <header class="tfrsf-joomla__header">
                <h2 class="tfrsf-joomla__title"><?php echo $esc($headingText); ?></h2>
                <p class="tfrsf-joomla__intro"><?php echo $esc($lblIntro); ?></p>
            </header>
        <?php endif; ?>

        <div class="tfrsf-joomla__app" data-tfrsf-app>
            <?php if (is_array($fallback)) : ?>
                <div class="tfrsf-joomla__fallback">
                    <h3 class="tfrsf-joomla__result-heading">
                        <?php echo $esc((string) ($fallback['label'] ?? 'Oval') . ' face shape'); ?>
                    </h3>
                    <p class="tfrsf-joomla__body">
                        <?php echo $esc((string) ($fallback['description'] ?? '')); ?>
                    </p>
                    <?php if (!empty($fallback['eyewear']['best']) && is_array($fallback['eyewear']['best'])) : ?>
                        <div class="tfrsf-joomla__card">
                            <h4 class="tfrsf-joomla__card-title">Eyewear frames to try</h4>
                            <div class="tfrsf-joomla__pills">
                                <?php foreach ($fallback['eyewear']['best'] as $frame) : ?>
                                    <span class="tfrsf-joomla__pill"><?php echo $esc((string) $frame); ?></span>
                                <?php endforeach; ?>
                            </div>
                            <p class="tfrsf-joomla__body">
                                <?php echo $esc((string) ($fallback['eyewear']['why'] ?? '')); ?>
                            </p>
                        </div>
                    <?php endif; ?>
                    <?php if (!empty($fallback['hairstyles']['principle'])) : ?>
                        <div class="tfrsf-joomla__card">
                            <h4 class="tfrsf-joomla__card-title">Hairstyle balance</h4>
                            <p class="tfrsf-joomla__body">
                                <?php echo $esc((string) $fallback['hairstyles']['principle']); ?>
                            </p>
                        </div>
                    <?php endif; ?>
                    <?php if (!empty($fallback['beards']['goal'])) : ?>
                        <div class="tfrsf-joomla__card">
                            <h4 class="tfrsf-joomla__card-title">Beard &amp; grooming balance</h4>
                            <p class="tfrsf-joomla__body">
                                <?php echo $esc((string) $fallback['beards']['goal']); ?>
                            </p>
                        </div>
                    <?php endif; ?>
                </div>
            <?php endif; ?>
        </div>

        <script type="application/json" data-tfrsf-catalog><?php echo $catalogJson; ?></script>
    </div>
</div>
