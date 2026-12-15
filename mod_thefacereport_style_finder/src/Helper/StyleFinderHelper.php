<?php

/**
 * @package     KnownByOne.Module
 * @subpackage  mod_thefacereport_style_finder
 *
 * @copyright   (C) 2026 Known by One, LLC <https://thefacereport.com/>
 * @license     GNU General Public License version 2 or later; see LICENSE.txt
 */

namespace KnownByOne\Module\TheFaceReportStyleFinder\Site\Helper;

defined('_JEXEC') or die;

class StyleFinderHelper
{
    /** @var array<string, mixed>|null */
    private static ?array $catalogCache = null;

    /**
     * Load the canonical offline face-shape proportion and styling catalog.
     *
     * @param   string|null  $dataFile  Optional override path for testing.
     *
     * @return  array<string, mixed>
     */
    public function getCatalog(?string $dataFile = null): array
    {
        if (self::$catalogCache !== null && $dataFile === null) {
            return self::$catalogCache;
        }

        $candidates = [];
        if ($dataFile !== null) {
            $candidates[] = $dataFile;
        } else {
            $candidates[] = dirname(__DIR__, 2) . '/data/style-finder-data.json';
            if (defined('JPATH_ROOT')) {
                $candidates[] = JPATH_ROOT . '/modules/mod_thefacereport_style_finder/data/style-finder-data.json';
            }
        }

        $path = null;
        foreach ($candidates as $candidate) {
            if (is_file($candidate) && is_readable($candidate)) {
                $path = $candidate;
                break;
            }
        }

        if ($path === null) {
            return [];
        }

        $raw = file_get_contents($path);
        if (!is_string($raw)) {
            return [];
        }

        $decoded = json_decode($raw, true);
        if (!is_array($decoded)) {
            return [];
        }

        if ($dataFile === null) {
            self::$catalogCache = $decoded;
        }

        return $decoded;
    }

    /**
     * Return all 6 face shapes in canonical display order.
     *
     * @param   string|null  $dataFile  Optional override path for testing.
     *
     * @return  array<int, array<string, mixed>>
     */
    public function getShapes(?string $dataFile = null): array
    {
        $catalog = $this->getCatalog($dataFile);
        $order   = $catalog['shapeOrder'] ?? [];
        $styles  = $catalog['styles'] ?? [];
        $result  = [];

        foreach ($order as $slug) {
            if (isset($styles[$slug]) && is_array($styles[$slug])) {
                $result[] = $styles[$slug];
            }
        }

        return $result;
    }

    /**
     * Retrieve the full eyewear, hairstyle, and beard style guide for one face shape.
     *
     * @param   string       $shape     Face shape slug (oval, round, square, heart, diamond, oblong).
     * @param   string|null  $dataFile  Optional override path for testing.
     *
     * @return  array<string, mixed>|null
     */
    public function getShapeGuide(string $shape, ?string $dataFile = null): ?array
    {
        $slug    = strtolower(trim($shape));
        $catalog = $this->getCatalog($dataFile);
        $styles  = $catalog['styles'] ?? [];

        if (!isset($styles[$slug]) || !is_array($styles[$slug])) {
            return null;
        }

        return $styles[$slug];
    }

    /**
     * Resolve 4 proportion answers (each integer 0, 1, or 2) against all 81 lookup paths.
     *
     * @param   array<int, int|string>  $answers   Four option indices (0..2).
     * @param   string|null             $dataFile  Optional override path for testing.
     *
     * @return  array<string, mixed>|null
     */
    public function classify(array $answers, ?string $dataFile = null): ?array
    {
        $values = array_values($answers);
        if (count($values) !== 4) {
            return null;
        }

        $key = '';
        foreach ($values as $val) {
            if (is_bool($val) || !is_numeric($val)) {
                return null;
            }
            $intVal = (int) $val;
            if ((string) $intVal !== trim((string) $val) || $intVal < 0 || $intVal > 2) {
                return null;
            }
            $key .= (string) $intVal;
        }

        $catalog  = $this->getCatalog($dataFile);
        $outcomes = $catalog['outcomes'] ?? [];
        $styles   = $catalog['styles'] ?? [];

        if (!isset($outcomes[$key]) || !is_array($outcomes[$key]) || empty($outcomes[$key])) {
            return null;
        }

        $primarySlug  = (string) $outcomes[$key][0];
        $runnerUpSlug = isset($outcomes[$key][1]) ? (string) $outcomes[$key][1] : null;
        $primaryGuide = $styles[$primarySlug] ?? null;

        if (!is_array($primaryGuide)) {
            return null;
        }

        return [
            'key'           => $key,
            'shape'         => $primarySlug,
            'label'         => (string) ($primaryGuide['label'] ?? ucfirst($primarySlug)),
            'runnerUp'      => $runnerUpSlug,
            'runnerUpLabel' => ($runnerUpSlug !== null && isset($styles[$runnerUpSlug]['label']))
                ? (string) $styles[$runnerUpSlug]['label']
                : null,
            'guide'         => $primaryGuide,
            'runnerUpGuide' => ($runnerUpSlug !== null && isset($styles[$runnerUpSlug]))
                ? $styles[$runnerUpSlug]
                : null,
        ];
    }
}
